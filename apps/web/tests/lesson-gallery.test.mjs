import { expect, test } from 'bun:test'
import { getSchema } from '@tiptap/core'
import { DOMParser, DOMSerializer } from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import { Window } from 'happy-dom'
import { LessonGallery } from '../components/Objects/Editor/Extensions/Gallery/LessonGallery'
import { galleryImages } from '../components/Objects/Editor/Extensions/Gallery/galleryData'

const image = {
  id: 'sample',
  alt: 'Measured specimen',
  caption: '<Result>',
  blockObject: {
    block_uuid: 'block_sample',
    content: { file_id: 'specimen', file_format: 'png', activity_uuid: 'activity_example' },
  },
}

test('hosted gallery references and captions survive clipboard HTML', async () => {
  const dom = new Window()
  const schema = getSchema([StarterKit, LessonGallery])
  try {
    const attrs = { blockId: 'section', layout: 'carousel', columns: 2, images: [image] }
    const doc = schema.nodeFromJSON({ type: 'doc', content: [{ type: 'gallery', attrs }] })
    doc.check()
    const element = dom.document.createElement('div')
    element.append(DOMSerializer.fromSchema(schema).serializeFragment(doc.content, { document: dom.document }))
    expect(element.querySelector('figcaption').textContent).toBe('<Result>')
    expect(DOMParser.fromSchema(schema).parse(element).firstChild.attrs).toEqual(attrs)
  } finally {
    await dom.happyDOM.close()
  }
})

test('gallery references exclude unscoped links, malformed paths and duplicate entries', () => {
  expect(galleryImages([
    image, image,
    { id: 'link', url: 'https://example.test/image.png' },
    { ...image, id: 'malformed', blockObject: { ...image.blockObject, block_uuid: '../sample' } },
  ])).toEqual([image])
})
