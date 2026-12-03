import { Node, mergeAttributes } from '@tiptap/core'
import { lhNodeView } from '@components/Objects/Editor/core/nodeView'
import InlineMathView from './InlineMathView'

export default Node.create({
  name: 'inlineMath',
  group: 'inline',
  inline: true,
  atom: true,
  marks: '',

  addAttributes() {
    return {
      latex: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-latex') ?? '',
        renderHTML: (attrs) => ({ 'data-latex': attrs.latex }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'span[data-inline-math][data-latex]' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    return ['span', mergeAttributes({ 'data-inline-math': '' }, HTMLAttributes), node.attrs.latex ?? '']
  },

  renderText({ node }) {
    return node.attrs.latex ? `\\(${node.attrs.latex}\\)` : ''
  },

  addNodeView() {
    return lhNodeView(InlineMathView, { as: 'span' })
  },
})
