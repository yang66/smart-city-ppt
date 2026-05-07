// 在浏览器控制台直接运行此代码来测试

console.log('=== 开始测试 ===');

// 1. 检查Vue
if (typeof Vue !== 'undefined') {
    console.log('✅ Vue 3 已加载, 版本:', Vue.version);
} else {
    console.error('❌ Vue 3 未加载');
}

// 2. 检查BaseAgent
if (typeof BaseAgent !== 'undefined') {
    console.log('✅ BaseAgent 已加载');
} else {
    console.error('❌ BaseAgent 未加载');
}

// 3. 检查RequirementAnalysisAgent
if (typeof RequirementAnalysisAgent !== 'undefined') {
    console.log('✅ RequirementAnalysisAgent 已加载');
} else {
    console.error('❌ RequirementAnalysisAgent 未加载');
}

// 4. 测试computed属性访问方式
console.log('\n=== 测试Vue Computed属性 ===');

try {
    const TestApp = {
        data() {
            return {
                testValue: 'hello'
            };
        },
        computed: {
            testComputed() {
                return this.testValue + ' world';
            }
        },
        mounted() {
            // 正确的访问方式：作为属性
            const result1 = this.testComputed;
            console.log('✅ 属性访问 this.testComputed =', result1);

            // 检查类型
            if (typeof this.testComputed === 'function') {
                console.error('❌ 错误：computed属性是function类型（应该是getter）');
            } else {
                console.log('✅ 正确：computed属性不是function');
            }

            // 尝试错误的方式：作为函数调用
            try {
                const result2 = this.testComputed();
                console.error('❌ 不应该成功：this.testComputed() 不应该工作');
            } catch (e) {
                console.log('✅ 正确：作为函数调用会报错 -', e.message);
            }
        }
    };

    const app = Vue.createApp(TestApp);
    app.mount(document.body);

    console.log('\n✅ 测试完成！Vue computed属性应该通过属性访问（不带括号）');

} catch (error) {
    console.error('❌ 测试失败:', error);
}

console.log('\n=== 当前页面脚本版本 ===');
const scripts = document.querySelectorAll('script[src]');
scripts.forEach(script => {
    if (script.src.includes('requirement-analysis-enhanced')) {
        console.log('📄', script.src);
    }
});
