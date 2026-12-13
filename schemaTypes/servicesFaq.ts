import {defineField, defineType} from 'sanity'
import {languageField} from './i18nFields'

export const servicesFaq = defineType({
  name: 'servicesFaq',
  title: 'FAQ для сторінки послуг',
  type: 'document',
  initialValue: {
    title: 'FAQ для сторінки послуг',
  },
  fields: [
    languageField(),
    defineField({
      name: 'title',
      title: 'Заголовок',
      type: 'string',
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: 'faqSection',
      title: 'FAQ',
      type: 'faqSection',
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      items: 'faqSection.items',
    },
    prepare({title, items}) {
      const count = Array.isArray(items) ? items.length : 0
      return {
        title: title || 'FAQ для сторінки послуг',
        subtitle: `Питань: ${count}`,
      }
    },
  },
})
