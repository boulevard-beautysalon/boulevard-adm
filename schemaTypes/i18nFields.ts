import {defineField} from 'sanity'

/** Site languages. Documents without `language` count as Danish. */
export const LANGUAGES = [
  {id: 'da', title: 'Dansk 🇩🇰'},
  {id: 'en', title: 'English 🇬🇧'},
] as const

/** "Мова" field: which version of the site shows this document (/ or /en). */
export function languageField(group?: string) {
  return defineField({
    name: 'language',
    title: 'Мова',
    description: 'Dansk = основний сайт (/), English = англійська версія (/en).',
    type: 'string',
    group,
    initialValue: 'da',
    options: {
      list: LANGUAGES.map(({id, title}) => ({value: id, title})),
      layout: 'radio',
      direction: 'horizontal',
    },
  })
}

/**
 * "Переклад для" link: on an English document, points to the Danish original.
 * Used for hreflang and the DA/EN switcher (it opens the matching page).
 */
export function translationOfField(type: string, group?: string) {
  return defineField({
    name: 'translationOf',
    title: 'Переклад для (датський оригінал)',
    description: 'Лише для англійської версії: оберіть датський документ, який вона перекладає.',
    type: 'reference',
    to: [{type}],
    group,
    hidden: ({document}) => document?.language !== 'en',
    options: {
      filter: 'coalesce(language, "da") == "da"',
    },
  })
}
