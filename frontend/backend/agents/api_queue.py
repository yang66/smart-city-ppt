"""
API请求队列管理器（Python跨平台版本）

功能：使用文件锁确保所有AI API请求串行执行，避免触发QPS限制

使用方法：
from api_queue import api_queue

result = api_queue.enqueue(
    task=lambda: call_ai_api(prompt),
    task_name="需求分析"
)
"""

import os
import time
import tempfile
from pathlib import Path
from datetime import datetime
import threading
import sys

# Windows兼容的文件锁实现
if sys.platform == 'win32':
    import msvcrt
else:
    import fcntl


class APIQueue:
    def __init__(self):
        self.lock_file_path = Path(tempfile.gettempdir()) / "smartcity_api_queue.lock"
        self.min_interval = 20.0  # 默认最小请求间隔（秒）- 会在enqueue中根据模型动态调整
        self.last_request_time = 0
        self.request_count = 0
        self.local_lock = threading.Lock()  # 进程内锁
        self.max_wait_time = 300  # 最大等待时间（秒）

    def get_min_interval_for_model(self, model):
        """根据模型返回最小请求间隔（动态QPS限制）

        Args:
            model: 模型名称字符串

        Returns:
            最小请求间隔（秒）
        """
        if not model:
            return 20.0  # 默认值

        model_lower = model.lower()

        # GLM-4.7付费模型，支持更高QPS
        if 'glm-4.7' in model_lower or 'glm47' in model_lower:
            return 5.0
        # GLM免费模型，保持严格限制
        elif 'glm-4-flash' in model_lower or 'flash' in model_lower:
            return 20.0
        # 其他付费模型
        elif 'glm-4-plus' in model_lower or 'glm-4-0520' in model_lower or 'glm-4' in model_lower:
            return 10.0
        # 默认值
        else:
            return 10.0

    def _acquire_lock(self):
        """获取文件锁（跨进程）"""
        try:
            self.lock_file = open(self.lock_file_path, 'w')

            # Windows平台使用msvcrt
            if sys.platform == 'win32':
                # Windows下的文件锁定
                msvcrt.locking(self.lock_file.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                # Unix/Linux使用fcntl
                fcntl.flock(self.lock_file.fileno(), fcntl.LOCK_EX)

            print(f"[API队列] 获取文件锁成功", file=sys.stderr, flush=True)
            return True
        except Exception as e:
            print(f"[ERROR] [API队列] 获取文件锁失败: {e}", file=sys.stderr, flush=True)
            return False

    def _release_lock(self):
        """释放文件锁"""
        try:
            if hasattr(self, 'lock_file') and self.lock_file:
                if sys.platform == 'win32':
                    # Windows解锁
                    msvcrt.locking(self.lock_file.fileno(), msvcrt.LK_UNLCK, 1)
                else:
                    # Unix/Linux解锁
                    fcntl.flock(self.lock_file.fileno(), fcntl.LOCK_UN)

                self.lock_file.close()
                print(f"[API队列] 释放文件锁", file=sys.stderr, flush=True)
        except Exception as e:
            print(f"[WARN] [API队列] 释放文件锁失败: {e}", file=sys.stderr, flush=True)

    def _wait_for_lock(self, timeout=30):
        """
        等待获取文件锁
        如果锁被其他进程持有，会等待直到超时
        """
        start_time = time.time()
        while time.time() - start_time < timeout:
            try:
                self.lock_file = open(self.lock_file_path, 'w')

                if sys.platform == 'win32':
                    # 尝试获取锁（非阻塞）
                    try:
                        msvcrt.locking(self.lock_file.fileno(), msvcrt.LK_NBLCK, 1)
                        print(f"[API队列] 获取文件锁成功", file=sys.stderr, flush=True)
                        return True
                    except IOError:
                        # 锁被其他进程持有，等待后重试
                        self.lock_file.close()
                        time.sleep(0.1)
                        continue
                else:
                    # Unix/Linux使用阻塞式锁
                    fcntl.flock(self.lock_file.fileno(), fcntl.LOCK_EX)
                    print(f"[API队列] 获取文件锁成功", file=sys.stderr, flush=True)
                    return True

            except Exception as e:
                print(f"[WARN] [API队列] 等待锁时出错: {e}", flush=True)
                time.sleep(0.1)

        print(f"[ERROR] [API队列] 等待锁超时 ({timeout}秒)", flush=True)
        return False

    def enqueue(self, task, task_name="Unknown", model=None):
        """
        将任务加入队列并执行

        Args:
            task: 可调用的任务函数
            task_name: 任务名称（用于日志）
            model: 模型名称（用于动态调整QPS限制）

        Returns:
            任务执行结果
        """
        # 进程内锁（防止同一进程内的并发）
        with self.local_lock:
            # 跨进程锁（等待其他进程释放）
            if not self._wait_for_lock(timeout=self.max_wait_time):
                raise Exception(f"无法获取API队列锁（等待超时 {self.max_wait_time}秒）")

            try:
                # 动态获取最小请求间隔
                actual_min_interval = self.get_min_interval_for_model(model)

                # 检查是否需要等待
                current_time = time.time()
                time_since_last_request = current_time - self.last_request_time
                wait_time = max(0, actual_min_interval - time_since_last_request)

                if wait_time > 0:
                    print(f"[WAIT] [API队列] 等待 {wait_time:.1f}秒 以避免QPS限制（模型: {model or '未指定'}）...", file=sys.stderr, flush=True)
                    time.sleep(wait_time)

                # 执行任务
                print(f"[START] [API队列] 开始执行: {task_name}", file=sys.stderr, flush=True)
                start_time = time.time()

                result = task()

                elapsed = time.time() - start_time
                print(f"[OK] [API队列] 任务完成: {task_name} (耗时: {elapsed:.1f}秒)", file=sys.stderr, flush=True)

                self.request_count += 1
                self.last_request_time = time.time()

                return result

            finally:
                self._release_lock()

    def get_status(self):
        """获取队列状态"""
        return {
            "request_count": self.request_count,
            "last_request_time": datetime.fromtimestamp(self.last_request_time).isoformat() if self.last_request_time > 0 else None,
            "min_interval": self.min_interval,
            "platform": sys.platform
        }


# 创建全局单例
api_queue = APIQueue()


if __name__ == "__main__":
    # 测试代码
    def test_task(name):
        print(f"[测试] 执行任务: {name}")
        time.sleep(1)
        return f"结果: {name}"

    print("=== API队列测试 ===")
    print(f"平台: {sys.platform}")

    for i in range(3):
        result = api_queue.enqueue(
            task=lambda n=i: test_task(f"任务{n+1}"),
            task_name=f"测试任务{i+1}"
        )
        print(f"结果: {result}")

    print(f"\n状态: {api_queue.get_status()}")
