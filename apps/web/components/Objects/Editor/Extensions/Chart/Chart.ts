import { Node } from '@tiptap/core'
import { lhNodeView } from '@components/Objects/Editor/core/nodeView'
import ChartView from './ChartView'
import { readChart } from './chartData'

export default Node.create({
  name: 'chart',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      type: { default: 'column', rendered: false },
      title: { default: '', rendered: false },
      data: { default: null, rendered: false },
    }
  },

  parseHTML() {
    return [{
      tag: 'figure[data-lesson-chart]',
      getAttrs: (element) => {
        try {
          const value = element.getAttribute('data-lesson-chart')
          return value && value.length < 20_000 ? readChart(JSON.parse(value)) ?? false : false
        } catch {
          return false
        }
      },
    }]
  },

  renderHTML({ node }) {
    const chart = readChart(node.attrs)
    return chart
      ? ['figure', { 'data-lesson-chart': JSON.stringify(chart) }, ['figcaption', chart.title]]
      : ['figure', ['figcaption', 'Chart data unavailable']]
  },

  addNodeView() {
    return lhNodeView(ChartView)
  },
})
