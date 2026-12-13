import {defineArrayMember, defineField, defineType} from 'sanity'

export const LEGAL_PAGE_KEYS = [
  {value: 'about', title: 'Про нас (/om-os) — сторінка для Google і AI'},
  {value: 'privacy', title: 'Політика конфіденційності (/privatlivspolitik)'},
  {value: 'cookies', title: 'Політика cookies (/cookiepolitik)'},
  {value: 'terms', title: 'Умови торгівлі (/handelsbetingelser)'},
]

/**
 * Info pages: "Om os" (about) and the legal pages (privacy, cookies, terms). One document per page and language,
 * ids legalPage-<key>-<da|en>. The site URL is fixed by the page key.
 */
export const legalPage = defineType({
  name: 'legalPage',
  title: 'Юридична сторінка',
  type: 'document',
  fields: [
    defineField({
      name: 'pageKey',
      title: 'Сторінка',
      type: 'string',
      options: {list: LEGAL_PAGE_KEYS, layout: 'radio'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'language',
      title: 'Мова',
      type: 'string',
      initialValue: 'da',
      options: {
        list: [
          {value: 'da', title: 'Dansk 🇩🇰'},
          {value: 'en', title: 'English 🇬🇧'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Заголовок (H1)',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta description',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Дата останнього оновлення',
      type: 'date',
    }),
    defineField({
      name: 'body',
      title: 'Текст',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Звичайний', value: 'normal'},
            {title: 'H2', value: 'h2'},
            {title: 'H3', value: 'h3'},
          ],
          lists: [
            {title: 'Маркований', value: 'bullet'},
            {title: 'Нумерований', value: 'number'},
          ],
          marks: {
            decorators: [
              {title: 'Жирний', value: 'strong'},
              {title: 'Курсив', value: 'em'},
            ],
            annotations: [
              defineArrayMember({
                name: 'link',
                title: 'Посилання',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (rule) =>
                      rule.uri({allowRelative: true, scheme: ['http', 'https', 'mailto']}),
                  }),
                ],
              }),
            ],
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'title', language: 'language', pageKey: 'pageKey'},
    prepare: ({title, language, pageKey}) => ({
      title,
      subtitle: `${language === 'en' ? '🇬🇧 English' : '🇩🇰 Dansk'} · ${pageKey ?? ''}`,
    }),
  },
})
