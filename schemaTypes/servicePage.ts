import {defineArrayMember, defineField, defineType} from 'sanity'
import {languageField, translationOfField} from './i18nFields'

/**
 * SEO landing page for one service, served at /{slug}
 * (e.g. /voksbehandling-horsens). Follows the service-page template from the
 * SEO plan: direct answer first, prices, "Hvad er …?", steps, aftercare, FAQ,
 * internal links and a visible "Opdateret" date.
 */
export const servicePage = defineType({
  name: 'servicePage',
  title: 'Сторінка послуги (SEO)',
  type: 'document',
  groups: [
    {name: 'main', title: 'Основне', default: true},
    {name: 'content', title: 'Контент'},
    {name: 'gallery', title: 'Галерея'},
    {name: 'links', title: 'Посилання'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    languageField('main'),
    translationOfField('servicePage', 'main'),
    defineField({
      name: 'title',
      title: 'H1 (послуга + Horsens)',
      description: 'Напр.: «Voksbehandling i Horsens (Waxing)». Датська назва першою.',
      type: 'string',
      group: 'main',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL (slug)',
      description: 'Без слеша, латиницею: напр. voksbehandling-horsens',
      type: 'slug',
      group: 'main',
      options: {
        source: 'title',
        maxLength: 96,
        slugify: (input: string) =>
          input
            .toLowerCase()
            .trim()
            .replace(/æ/g, 'ae')
            .replace(/ø/g, 'oe')
            .replace(/å/g, 'aa')
            .replace(/\(.*?\)/g, '')
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-'),
        isUnique: (value, context) => context.defaultIsUnique(value, context),
      },
      validation: (Rule) =>
        Rule.required().custom((slug) => {
          const reserved = ['services', 'blog', 'gavekort', 'api']
          if (slug?.current && reserved.includes(slug.current)) {
            return 'Цей URL уже зайнятий іншою сторінкою сайту.'
          }
          if (slug?.current && !/^[a-z0-9-]+$/.test(slug.current)) {
            return 'Тільки малі латинські літери, цифри та дефіс.'
          }
          return true
        }),
    }),
    defineField({
      name: 'navLabel',
      title: 'Коротка назва для меню',
      description: 'Напр.: «Voksbehandling». Показується в меню та в підвалі.',
      type: 'string',
      group: 'main',
      validation: (Rule) => Rule.required().max(40),
    }),
    defineField({
      name: 'order',
      title: 'Порядок у меню',
      type: 'number',
      group: 'main',
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: 'intro',
      title: 'Вступ — пряма відповідь (перші ~50 слів)',
      description: 'Що це, ціна «fra», тривалість, де (Kongensgade 19, Horsens).',
      type: 'text',
      rows: 4,
      group: 'main',
      validation: (Rule) => Rule.required().max(600),
    }),
    defineField({
      name: 'bookingButton',
      title: 'Кнопка запису',
      type: 'object',
      group: 'main',
      validation: (Rule) => Rule.required(),
      fields: [
        defineField({
          name: 'label',
          title: 'Текст кнопки',
          type: 'string',
          initialValue: 'Book tid',
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: 'url',
          title: 'Посилання (Planway)',
          type: 'url',
          validation: (Rule) => Rule.required().uri({scheme: ['http', 'https']}),
        }),
      ],
    }),
    defineField({
      name: 'heroImage',
      title: 'Зображення',
      type: 'image',
      group: 'main',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt-текст (описово, датською)',
          type: 'string',
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: 'gallery',
      title: 'Галерея фото',
      description:
        'Фото робіт і салону: на сайті гортаються свайпом і відкриваються на весь екран зі збільшенням. Перетягуйте, щоб змінити порядок.',
      type: 'array',
      group: 'gallery',
      options: {layout: 'grid'},
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt-текст (описово, датською)',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'caption',
              title: 'Підпис (необовʼязково)',
              type: 'string',
            }),
          ],
        }),
      ],
      validation: (Rule) => Rule.max(30),
    }),
    defineField({
      name: 'priceTable',
      title: 'Ціни',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'priceRow',
          fields: [
            defineField({
              name: 'name',
              title: 'Процедура',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'price',
              title: 'Ціна, DKK (число)',
              type: 'number',
              validation: (Rule) => Rule.min(0),
            }),
            defineField({
              name: 'priceFrom',
              title: 'Ціна «fra» (від)',
              type: 'boolean',
              initialValue: true,
            }),
            defineField({
              name: 'duration',
              title: 'Тривалість',
              description: 'Напр.: «45 min» або «1,5–2,5 timer»',
              type: 'string',
            }),
          ],
          preview: {
            select: {title: 'name', price: 'price', from: 'priceFrom', duration: 'duration'},
            prepare({title, price, from, duration}) {
              const priceText =
                typeof price === 'number' ? `${from ? 'fra ' : ''}${price} kr.` : 'ціна не вказана'
              return {title, subtitle: [priceText, duration].filter(Boolean).join(' · ')}
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'whatIsTitle',
      title: 'Заголовок блоку «Hvad er …?»',
      type: 'string',
      group: 'content',
    }),
    defineField({
      name: 'whatIs',
      title: 'Відповідь «Hvad er …?» (40–60 слів)',
      type: 'text',
      rows: 4,
      group: 'content',
    }),
    defineField({
      name: 'steps',
      title: 'Sådan foregår behandlingen (кроки)',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'aftercare',
      title: 'Efterpleje (поради)',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'whyUs',
      title: 'Hvorfor vælge Boulevard? (пункти)',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'body',
      title: 'Додатковий текст (необовʼязково)',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'block'})],
    }),
    defineField({
      name: 'faq',
      title: 'FAQ (4–6 питань)',
      type: 'faqSection',
      group: 'content',
    }),
    defineField({
      name: 'relatedServices',
      title: 'Сусідні послуги (2–4)',
      type: 'array',
      group: 'links',
      of: [defineArrayMember({type: 'reference', to: [{type: 'servicePage'}]})],
      validation: (Rule) => Rule.max(6).unique(),
    }),
    defineField({
      name: 'relatedPosts',
      title: 'Статті блогу на тему (2–6)',
      type: 'array',
      group: 'links',
      of: [defineArrayMember({type: 'reference', to: [{type: 'blogPost'}]})],
      validation: (Rule) => Rule.max(6).unique(),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Дата «Opdateret»',
      description: 'Показується на сторінці. Оновлюйте при зміні цін чи тексту.',
      type: 'date',
      group: 'main',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'seoSettings',
      group: 'seo',
    }),
  ],
  orderings: [
    {title: 'Порядок у меню', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'title', slug: 'slug.current', media: 'heroImage', language: 'language'},
    prepare({title, slug, media, language}) {
      const prefix = language === 'en' ? '🇬🇧 /en' : '🇩🇰 '
      return {title, subtitle: slug ? `${prefix}/${slug}` : 'без URL', media}
    },
  },
})
