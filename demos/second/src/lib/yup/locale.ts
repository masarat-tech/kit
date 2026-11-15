import { setLocale } from 'yup';
import { createYupTranslator, defaultYupMessages } from '@/lib/yup/messages';
import {
  setYupTranslator,
  yupFieldPath,
  yupParamText,
  yupT,
  type YupMessageParams,
  type YupTranslate,
} from '@/lib/yup/translate';

const yupLocale = {
  mixed: {
    default: (params: YupMessageParams) =>
      yupT('yup.mixed.default', { path: yupFieldPath(params) }),
    required: (params: YupMessageParams) =>
      yupT('yup.mixed.required', { path: yupFieldPath(params) }),
    defined: (params: YupMessageParams) =>
      yupT('yup.mixed.defined', { path: yupFieldPath(params) }),
    notNull: (params: YupMessageParams) =>
      yupT('yup.mixed.notNull', { path: yupFieldPath(params) }),
    oneOf: (params: YupMessageParams) =>
      yupT('yup.mixed.oneOf', {
        path: yupFieldPath(params),
        values: yupParamText(params.values),
      }),
    notOneOf: (params: YupMessageParams) =>
      yupT('yup.mixed.notOneOf', {
        path: yupFieldPath(params),
        values: yupParamText(params.values),
      }),
    notType: (params: YupMessageParams) =>
      yupT('yup.mixed.notType', {
        path: yupFieldPath(params),
        type: yupParamText(params.type),
      }),
  },
  string: {
    length: (params: YupMessageParams) =>
      yupT('yup.string.length', {
        path: yupFieldPath(params),
        length: yupParamText(params.length),
      }),
    min: (params: YupMessageParams) =>
      yupT('yup.string.min', {
        path: yupFieldPath(params),
        min: yupParamText(params.min),
      }),
    max: (params: YupMessageParams) =>
      yupT('yup.string.max', {
        path: yupFieldPath(params),
        max: yupParamText(params.max),
      }),
    matches: (params: YupMessageParams) =>
      yupT('yup.string.matches', {
        path: yupFieldPath(params),
        regex: yupParamText(params.regex),
      }),
    email: (params: YupMessageParams) => yupT('yup.string.email', { path: yupFieldPath(params) }),
    url: (params: YupMessageParams) => yupT('yup.string.url', { path: yupFieldPath(params) }),
    uuid: (params: YupMessageParams) => yupT('yup.string.uuid', { path: yupFieldPath(params) }),
    datetime: (params: YupMessageParams) =>
      yupT('yup.string.datetime', { path: yupFieldPath(params) }),
    datetime_offset: (params: YupMessageParams) =>
      yupT('yup.string.datetime_offset', { path: yupFieldPath(params) }),
    datetime_precision: (params: YupMessageParams) =>
      yupT('yup.string.datetime_precision', {
        path: yupFieldPath(params),
        precision: yupParamText(params.precision),
      }),
    trim: (params: YupMessageParams) => yupT('yup.string.trim', { path: yupFieldPath(params) }),
    lowercase: (params: YupMessageParams) =>
      yupT('yup.string.lowercase', { path: yupFieldPath(params) }),
    uppercase: (params: YupMessageParams) =>
      yupT('yup.string.uppercase', { path: yupFieldPath(params) }),
  },
  number: {
    min: (params: YupMessageParams) =>
      yupT('yup.number.min', {
        path: yupFieldPath(params),
        min: yupParamText(params.min),
      }),
    max: (params: YupMessageParams) =>
      yupT('yup.number.max', {
        path: yupFieldPath(params),
        max: yupParamText(params.max),
      }),
    lessThan: (params: YupMessageParams) =>
      yupT('yup.number.lessThan', {
        path: yupFieldPath(params),
        less: yupParamText(params.less),
      }),
    moreThan: (params: YupMessageParams) =>
      yupT('yup.number.moreThan', {
        path: yupFieldPath(params),
        more: yupParamText(params.more),
      }),
    positive: (params: YupMessageParams) =>
      yupT('yup.number.positive', { path: yupFieldPath(params) }),
    negative: (params: YupMessageParams) =>
      yupT('yup.number.negative', { path: yupFieldPath(params) }),
    integer: (params: YupMessageParams) =>
      yupT('yup.number.integer', { path: yupFieldPath(params) }),
  },
  date: {
    min: (params: YupMessageParams) =>
      yupT('yup.date.min', {
        path: yupFieldPath(params),
        min: yupParamText(params.min),
      }),
    max: (params: YupMessageParams) =>
      yupT('yup.date.max', {
        path: yupFieldPath(params),
        max: yupParamText(params.max),
      }),
  },
  boolean: {
    isValue: (params: YupMessageParams) =>
      yupT('yup.boolean.isValue', {
        path: yupFieldPath(params),
        value: yupParamText(params.value),
      }),
  },
  object: {
    noUnknown: (params: YupMessageParams) =>
      yupT('yup.object.noUnknown', {
        path: yupFieldPath(params),
        unknown: yupParamText(params.unknown),
      }),
    exact: (params: YupMessageParams) =>
      yupT('yup.object.exact', {
        path: yupFieldPath(params),
        properties: yupParamText(params.properties),
      }),
  },
  array: {
    length: (params: YupMessageParams) =>
      yupT('yup.array.length', {
        path: yupFieldPath(params),
        length: yupParamText(params.length),
      }),
    min: (params: YupMessageParams) =>
      yupT('yup.array.min', {
        path: yupFieldPath(params),
        min: yupParamText(params.min),
      }),
    max: (params: YupMessageParams) =>
      yupT('yup.array.max', {
        path: yupFieldPath(params),
        max: yupParamText(params.max),
      }),
  },
  tuple: {
    notType: (params: YupMessageParams) =>
      yupT('yup.tuple.notType', { path: yupFieldPath(params) }),
  },
};

/**
 * Points Yup's built-in messages, and the helpers in `./methods`, at your i18n library. Pass its
 * `t` function (for vue-i18n: `i18n.global.t`). Each message is resolved when validation runs, so a
 * locale switch applies immediately. Without an argument the English defaults in `./messages` are
 * used, so a project without an i18n library still gets readable messages.
 */
export function setupYupLocale(t: YupTranslate = createYupTranslator(defaultYupMessages)): void {
  setYupTranslator(t);
  setLocale(yupLocale);
}
