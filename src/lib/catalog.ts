export const siteName = 'Web 基础学习实验室'

type LearningCase = {
  to: '/lab' | '/layout-shifts' | '/reflow' | '/repaint' | '/composite' | '/script-parsing' | '/preconnect' | '/preload' | '/data-url' | '/fiber'
  title: string
  description: string
}

export type Topic = {
  id: string
  title: string
  description: string
  cases: LearningCase[]
}

export type Category = {
  id: 'performance' | 'html' | 'css' | 'javascript' | 'react'
  title: string
  description: string
  topics: Topic[]
}

export const catalog: Category[] = [
  {
    id: 'performance',
    title: '性能优化',
    description: '测量页面加载，观察渲染时机，比较不同的资源加载策略。',
    topics: [
      {
        id: 'measurement',
        title: '加载测量',
        description: '记录刷新和站内跳转的请求，建立可重复的测量基线。',
        cases: [
          { to: '/lab', title: '加载基线', description: '对比直接刷新与站内跳转，并验证页面何时可以交互。' },
        ],
      },
      {
        id: 'rendering',
        title: '渲染与布局',
        description: '观察布局偏移，比较 DOM 读写顺序和 CSS 动画对布局、绘制与合成的影响。',
        cases: [
          { to: '/layout-shifts', title: '布局偏移（CLS）', description: '比较有无占位时卡片的位移，在 DevTools 中观察布局偏移。' },
          { to: '/reflow', title: '重排优化（Reflow）', description: '给条形统一加宽 10px，对比交替读写与批量读写引起的同步布局。' },
          { to: '/repaint', title: '重绘优化（Repaint）', description: '让商品卡片的阴影淡入淡出，对比两种 CSS 动画的重绘区域。' },
          { to: '/composite', title: '合成优化（Composite）', description: '用 left 和 transform 移动同一组商品卡片，对比主线程活动与合成图层。' },
        ],
      },
      {
        id: 'resource-loading',
        title: '资源加载',
        description: '观察脚本何时执行、连接何时建立，以及资源如何加载。',
        cases: [
          { to: '/script-parsing', title: '脚本阻塞 HTML 解析', description: '比较普通脚本、defer 和 async 的执行时机。' },
          { to: '/preconnect', title: 'preconnect 对比实验', description: '在请求发起前预热连接，观察连接时间的变化。' },
          { to: '/preload', title: 'preload 与 preconnect', description: '对比提前下载资源和提前建立连接的效果。' },
          { to: '/data-url', title: '数据网址（Data URL）', description: '对比同一张图片的内嵌与 HTTP 加载，动手编码并读取文本。' },
        ],
      },
    ],
  },
  {
    id: 'html',
    title: 'HTML 与无障碍',
    description: '用语义化元素组织内容，让表单和页面结构更容易理解和操作。',
    topics: [
      {
        id: 'semantics',
        title: '语义化结构',
        description: '理解标题层级和页面地标在文档中的作用。',
        cases: [],
      },
      {
        id: 'forms',
        title: '表单与验证',
        description: '练习用标签描述字段，并让浏览器验证输入内容。',
        cases: [],
      },
    ],
  },
  {
    id: 'css',
    title: 'CSS 与布局',
    description: '理解元素尺寸，练习让布局适应不同的内容和可用空间。',
    topics: [
      {
        id: 'box-model',
        title: '盒模型',
        description: '比较内容区、内边距与边框如何影响元素的实际宽度。',
        cases: [],
      },
      {
        id: 'responsive-layout',
        title: '响应式布局',
        description: '让同一组内容在宽窄不同的容器中自动排列。',
        cases: [],
      },
    ],
  },
  {
    id: 'javascript',
    title: 'JavaScript 与 DOM',
    description: '从浏览器事件和异步任务入手，理解界面如何响应用户操作。',
    topics: [
      {
        id: 'events',
        title: 'DOM 事件',
        description: '跟踪同一次点击经过祖先元素和目标元素的顺序。',
        cases: [],
      },
      {
        id: 'async',
        title: '异步与事件循环',
        description: '观察同步代码、微任务和定时器回调如何交错执行。',
        cases: [],
      },
    ],
  },
  {
    id: 'react',
    title: 'React',
    description: '从组件和状态出发，理解 React 如何更新界面。',
    topics: [
      {
        id: 'rendering',
        title: '渲染原理',
        description: '跟踪一次更新从计算到提交的过程，理解 React 怎样安排渲染工作。',
        cases: [
          { to: '/fiber', title: 'Fiber 架构', description: '在列表渲染时模拟一次按键，对比同步渲染和并发渲染下的输入等待时间。' },
        ],
      },
    ],
  },
]

export function findLearningCase(pathname: string) {
  for (const category of catalog) {
    for (const topic of category.topics) {
      const entry = topic.cases.find((item) => item.to === pathname)
      if (entry) return { category, topic, entry }
    }
  }
}
