import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {table} from '@sanity/table'
import {schemaTypes} from './schemaTypes'
import type {StructureBuilder} from 'sanity/structure'

/** Types with one document per language (Danish + English). */
const TRANSLATABLE_LISTS = ['servicePage', 'blogPost', 'service', 'teamMember']
const SINGLETONS = ['homeFaq', 'homePageSeo', 'results', 'servicesFaq', 'servicesPageSeo', 'workingHours']
const TRANSLATABLE_SINGLETONS = ['homeFaq', 'homePageSeo', 'servicesFaq', 'servicesPageSeo']

/** A document list split into 🇩🇰 Dansk / 🇬🇧 English. */
function bilingualList(
  S: StructureBuilder,
  type: string,
  title: string,
  ordering: {field: string; direction: 'asc' | 'desc'}[],
) {
  return S.listItem()
    .id(type)
    .title(title)
    .schemaType(type)
    .child(
      S.list()
        .title(title)
        .items([
          S.listItem()
            .id(`${type}-da`)
            .title('🇩🇰 Dansk')
            .schemaType(type)
            .child(
              S.documentList()
                .title(`${title} · Dansk`)
                .schemaType(type)
                .filter('_type == $type && coalesce(language, "da") == "da"')
                .params({type})
                .initialValueTemplates([S.initialValueTemplateItem(type)])
                .defaultOrdering(ordering),
            ),
          S.listItem()
            .id(`${type}-en`)
            .title('🇬🇧 English')
            .schemaType(type)
            .child(
              S.documentList()
                .title(`${title} · English`)
                .schemaType(type)
                .filter('_type == $type && language == "en"')
                .params({type})
                .initialValueTemplates([S.initialValueTemplateItem(`${type}-en`)])
                .defaultOrdering(ordering),
            ),
        ]),
    )
}

/** Singleton editor with a Danish and an English version (id and id-en). */
function bilingualSingleton(S: StructureBuilder, id: string, title: string) {
  return S.listItem()
    .id(id)
    .title(title)
    .child(
      S.list()
        .title(title)
        .items([
          S.listItem()
            .id(`${id}-da`)
            .title('🇩🇰 Dansk')
            .child(S.document().id(id).title(`${title} · Dansk`).schemaType(id).documentId(id)),
          S.listItem()
            .id(`${id}-en`)
            .title('🇬🇧 English')
            .child(
              S.document()
                .id(`${id}-en`)
                .title(`${title} · English`)
                .schemaType(id)
                .documentId(`${id}-en`)
                .initialValueTemplate(`${id}-en`),
            ),
        ]),
    )
}

export default defineConfig({
  name: 'default',
  title: 'boulevard-admin',

  projectId: '8nzg1eu4',
  dataset: 'production',

  plugins: [
    table(),
    structureTool({
      structure: (S) =>
        S.list()
          .title('Контент')
          .items([
            S.listItem()
              .id('homePageContent')
              .title('Головна сторінка')
              .child(
                S.list()
                  .title('Головна сторінка')
                  .items([
                    S.listItem()
                      .id('results')
                      .title('Слайдер Results для головної сторінки')
                      .child(
                        S.editor()
                          .id('results')
                          .title('Слайдер Results для головної сторінки')
                          .schemaType('results')
                          .documentId('results'),
                      ),
                    bilingualList(S, 'teamMember', 'Команда', [
                      {field: 'order', direction: 'asc'},
                      {field: 'name', direction: 'asc'},
                    ]),
                    S.listItem()
                      .id('workingHours')
                      .title('Години роботи')
                      .child(
                        S.editor()
                          .id('workingHours')
                          .title('Години роботи')
                          .schemaType('workingHours')
                          .documentId('workingHours'),
                      ),
                    bilingualSingleton(S, 'homeFaq', 'FAQ для головної сторінки'),
                    bilingualSingleton(S, 'homePageSeo', 'SEO для головної сторінки'),
                  ]),
              ),
            S.listItem()
              .id('servicesPageContent')
              .title('Сторінка Послуг')
              .child(
                S.list()
                  .title('Сторінка Послуг')
                  .items([
                    bilingualList(S, 'service', 'Послуги', [{field: 'title', direction: 'asc'}]),
                    bilingualList(S, 'servicePage', 'Сторінки послуг (SEO)', [{field: 'order', direction: 'asc'}]),
                    bilingualSingleton(S, 'servicesFaq', 'FAQ для сторінки послуг'),
                    bilingualSingleton(S, 'servicesPageSeo', 'SEO для сторінки послуг'),
                  ]),
              ),
            S.listItem()
              .title('Подарункові сертифікати')
              .schemaType('giftCard')
              .child(
                S.documentList()
                  .title('Подарункові сертифікати')
                  .filter('_type == "giftCard"')
                  .defaultOrdering([
                    {field: 'order', direction: 'asc'},
                    {field: 'amount', direction: 'asc'},
                  ]),
              ),
            bilingualList(S, 'blogPost', 'Статті блогу', [{field: '_createdAt', direction: 'desc'}]),
            S.listItem()
              .id('legalPages')
              .title('Юридичні сторінки (кукіс, політики, умови)')
              .schemaType('legalPage')
              .child(
                S.documentList()
                  .title('Юридичні сторінки')
                  .schemaType('legalPage')
                  .filter('_type == "legalPage"')
                  .defaultOrdering([
                    {field: 'pageKey', direction: 'asc'},
                    {field: 'language', direction: 'asc'},
                  ]),
              ),
          ]),
    }),
    visionTool(),
  ],

  document: {
    newDocumentOptions: (prev, {creationContext}) => {
      if (creationContext.type === 'global') {
        return prev.filter(
          (templateItem) =>
            ![...SINGLETONS, ...TRANSLATABLE_SINGLETONS.map((id) => `${id}-en`)].includes(
              templateItem.templateId,
            ),
        )
      }
      return prev
    },
    actions: (prev, context) => {
      if (
        SINGLETONS.includes(context.schemaType)
      ) {
        return prev.filter(({action}) => action !== 'duplicate')
      }
      return prev
    },
  },

  schema: {
    types: schemaTypes,
    // "New document" in the English lists starts with language = en.
    templates: (prev) => [
      ...prev,
      ...[...TRANSLATABLE_LISTS, ...TRANSLATABLE_SINGLETONS].map((type) => ({
        id: `${type}-en`,
        title: `${type} (English)`,
        schemaType: type,
        value: {language: 'en'},
      })),
    ],
  },
})
