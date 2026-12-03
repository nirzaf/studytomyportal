import { useEffect, useMemo, useRef, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { useEditor, EditorContent } from '@tiptap/react'

import EditorOptionsProvider from '@components/Contexts/Editor/EditorContext'
import TableOfContents from './TableOfContents'
import { findLessonHeading, revealLessonTabs } from '@components/Objects/Editor/Extensions/Tabs/lessonTabNavigation'
import { getActivityExtensions, normalizeActivityContent } from './activityExtensions'
import AICanvaToolkit from './AI/AICanvaToolkit'

interface Editor {
  content: string
  activity: any
  hideTableOfContents?: boolean
  // Passed by the activity/embed/board renderers so the video block can build
  // stream URLs even where the Org/Course React contexts aren't populated.
  courseUuid?: string
  orgUuid?: string
}

function Canva(props: Editor) {
  /**
   * Important Note : This is a workaround to enable user interaction features to be implemented easily, like text selection, AI features and other planned features, this is set to true but otherwise it should be set to false.
   * Another workaround is implemented below to disable the editor from being edited by the user by setting the caret-color to transparent and using a custom extension to filter out transactions that add/edit/remove text.
   * To let the various Custom Extensions know that the editor is not editable, React context (EditorOptionsProvider) will be used instead of props.extension.options.editable.
   */
  const isEditable = true

  const normalizedContent = useMemo(() => normalizeActivityContent(props.content), [props.content])

  const editor: any = useEditor({
    immediatelyRender: false,
    editable: isEditable,
    // The surface is contenteditable only so selection works (see above). On a
    // phone that would raise the keyboard and spellcheck squiggles on every
    // tap into the text, so ask for neither.
    editorProps: {
      attributes: {
        inputmode: 'none',
        spellcheck: 'false',
        autocorrect: 'off',
        autocapitalize: 'off',
      },
    },
    extensions: getActivityExtensions(props),

    content: normalizedContent,
  })

  const canvas = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!editor) return
    let frame = 0
    const followLocation = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const root = canvas.current
        const heading = root ? findLessonHeading(root, window.location.hash) : null
        if (!heading) return
        let revealed = false
        flushSync(() => { revealed = revealLessonTabs(heading) })
        if (revealed) heading.scrollIntoView()
      })
    }
    followLocation()
    window.addEventListener('hashchange', followLocation)
    return () => {
      window.removeEventListener('hashchange', followLocation)
      cancelAnimationFrame(frame)
    }
  }, [editor])

  const followLessonLink = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (!(event.target instanceof Element)) return
    const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
    const hash = anchor?.getAttribute('href')
    if (!hash || anchor?.target || anchor?.hasAttribute('download')) return
    const heading = findLessonHeading(event.currentTarget, hash)
    if (!heading) return
    // Open the panels before the browser follows the fragment and records history.
    flushSync(() => { revealLessonTabs(heading) })
  }

  return (
    <EditorOptionsProvider options={{ isEditable: false }}>
      <div className="w-full mx-auto">
        <AICanvaToolkit activity={props.activity} editor={editor} />
        <div ref={canvas} className="canva-content-wrapper" onClick={followLessonLink}>
          {!props.hideTableOfContents && <TableOfContents editor={editor} />}
          <EditorContent editor={editor} />
        </div>
      </div>
    </EditorOptionsProvider>
  )
}

export default Canva
