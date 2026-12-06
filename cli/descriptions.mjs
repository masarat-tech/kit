// One line per item: what it is for. `kit list`, `kit info` and the catalog show it, and
// `kit check` fails when an item has none, so a new starter item cannot ship undescribed.

// Items both kits have, with a description that is true for both.
const common = {
  // ── components ──
  'confirm-dialog': 'A yes/no dialog for destructive or important actions, with a loading state while it runs.',
  CopyText: 'Text with a copy button that shows a tick only when the copy worked.',
  'data-table': 'Paginated and infinite-scroll tables over TanStack Table, with sorting, row clicks and a pagination footer.',
  EntityAvatar: 'A name with its logo, or the first two letters of the name when there is no logo.',
  ErrorBoundary: 'Catches a render error in its children and shows a fallback instead of a blank page.',
  'form-dialog': 'A dialog that hosts a form: submit, cancel, and a loading state while it saves.',
  'form/checkbox-group': 'A group of checkboxes whose value is the array of checked options.',
  'form/date-picker': 'A date field with a calendar popover.',
  'form/editor': 'A rich text field (Tiptap) with a toolbar.',
  'form/file-upload': 'A file field that uploads through the project uploader and holds the uploaded media.',
  'form/image-upload': 'An image field with cropping and upload, holding the uploaded media.',
  'form/infinite-scroll-select': 'A select that loads its options page by page as the list scrolls.',
  'form/input-color': 'A colour field with a picker and a copyable hex value.',
  'form/input-number': 'A number field with steppers and locale formatting.',
  'form/input-otp': 'A one-time-code field, one box per digit.',
  'form/input-password': 'A password field with a show/hide toggle.',
  'form/input-text': 'A text field with label, hint, icons and validation message.',
  'form/multi-step-form': 'A form split into steps, with per-step validation and optional saved progress.',
  'form/phone': 'A phone field with a country picker, validated with libphonenumber.',
  'form/radio': 'A single radio option field.',
  'form/radio-group': 'A group of radio options whose value is the chosen option.',
  'form/select': 'A select field over a static list of options.',
  'form/shared': 'What every field is built on: the field shell, the value model and the field id.',
  'form/switch': 'A switch (toggle) field.',
  'form/tags-input': 'A field that holds a list of free-text tags.',
  'form/textarea': 'A multi-line text field.',
  'form/types': 'Prop types shared by the form fields.',
  icon: 'An icon from the bundled icon set, by name.',
  image: 'An image with a placeholder while it loads and when it fails.',
  'infinite-scroll': 'Calls a load function when its end scrolls into view.',
  PageWrapper: 'The page frame: title, subtitle and content area.',
  placeholders: 'Empty, error (inline or full page) and coming-soon states.',
  StatusBadge: 'A coloured badge for a status.',
  tooltip: 'A tooltip around any element.',

  // ── ui primitives (accessible Radix/Reka parts, styled with the kit tokens) ──
  'ui/accordion': 'Accordion primitive.',
  'ui/avatar': 'Avatar primitive with image and fallback.',
  'ui/button': 'Button with variants and sizes.',
  'ui/calendar': 'Calendar primitive.',
  'ui/card': 'Card container with header, content and footer parts.',
  'ui/chart': 'Shared chart parts (container, tooltip, legend) for the chart items.',
  'ui/chart-area': 'Area chart.',
  'ui/chart-bar': 'Bar chart.',
  'ui/chart-donut': 'Donut chart.',
  'ui/chart-line': 'Line chart.',
  'ui/checkbox': 'Checkbox primitive.',
  'ui/combobox': 'Combobox (searchable select) primitive.',
  'ui/dialog': 'Dialog primitive.',
  'ui/dropdown-menu': 'Dropdown menu primitive.',
  'ui/input': 'Text input primitive.',
  'ui/input-otp': 'One-time-code input primitive.',
  'ui/label': 'Label primitive.',
  'ui/native-select': 'Native select primitive.',
  'ui/number-field': 'Number field primitive with steppers.',
  'ui/pagination': 'Pagination primitive.',
  'ui/popover': 'Popover primitive.',
  'ui/radio-group': 'Radio group primitive.',
  'ui/skeleton': 'Loading skeleton block.',
  'ui/sonner': 'The toaster that shows the toasts of utils/toast.',
  'ui/switch': 'Switch primitive.',
  'ui/table': 'Table markup primitives.',
  'ui/tags-input': 'Tags input primitive.',
  'ui/textarea': 'Textarea primitive.',
  'ui/tooltip': 'Tooltip primitive.',


  // ── lib ──
  'lib/api': 'The Axios client (edit it for your backend: base url, headers).',
  'utils/defineEnv': 'Validates environment variables with a yup schema and returns them typed.',
  'utils/labels': 'Merges a component\'s English default labels with the ones you pass.',
  'lib/queryClient': 'A TanStack Query client: no retry on 4xx, one error handler for mutations.',
  'utils/routeBuilder': 'Typed named API routes: `route(\'users.detail\', { id })` with checked params.',
  'lib/table': 'The table contract: request params and the pagination any backend sends.',
  'constants/testIds': 'The `data-test-id` values the components use.',
  'lib/upload': 'The upload port: plug your storage in once with `configureUpload`.',
  'lib/yup': 'yup rules (phone, password, otp...) and English messages, translatable with one call.',

  // ── utils ──
  'utils/apiError': 'Reads the message and field errors out of an API error, and flattens nested validation errors into field paths.',
  'utils/clipboard': 'Copies text or rich content and answers true or false instead of throwing.',
  'utils/countries': 'Country list and flag emoji from a country code.',
  'utils/device': 'A stable id for this browser, saved in local storage.',
  'utils/format': 'Locale-aware formatters: numbers, money, dates, durations, sizes, lists, phones, text.',
  'utils/index': '`cn()`: merges Tailwind classes.',
  'utils/media': 'The value a media field holds, and helpers to build and send it.',
  'utils/openExternalLink': 'Opens a URL in a new tab with noopener, adding https when it is missing.',
  'utils/permissions': '`can(granted, required)`: one function for permission checks.',
  'utils/toast': 'Toasts in one call (`success`, `error`...) with translatable default titles.',

  // ── styles and types ──
  'css/colors': 'The colour palette (gray, primary... shades).',
  'css/index': 'The stylesheet entry: Tailwind, fonts and every token file.',
  'css/token': 'Semantic colour tokens (backgrounds, text, borders) for light and dark.',
  'css/typography': 'Type scale tokens.',
  'css/utilities': 'Tailwind utilities the components use (container, hide-scrollbar).',
  'types/api': 'The API response shapes the default table contract and error helpers read.',
  'types/media': 'Media types, re-exported from utils/media.',
};

// Items only one kit has, or that the framework changes the description of.
const vue = {
  // ── composables ──
  'composables/tableHelpers': 'Which table state to show (loading, error, rows, empty) and page navigation helpers.',
  'composables/types': 'Types of the table and infinite-scroll composables.',
  'composables/useDarkTheme': 'The light/dark choice, saved, following the device until the user picks one.',
  'composables/useDataInfiniteScroll': 'An infinite-scroll list over TanStack Query, for any backend pagination.',
  'composables/useDataTable': 'A paginated table over TanStack Query, for any backend pagination.',
  'composables/useDialog': 'Open/close state for a dialog.',
  'composables/useFormMedia': 'Turns media field values into what the API expects on submit.',
  'composables/useNetwork': 'Online/offline state, with a callback when the connection drops.',
  'composables/useTableState': 'Page, limit, sort, search and filters of a table, kept in one place.',
  'composables/useUploadImage': 'A mutation that uploads files with the project uploader.',
  'composables/useVirtualScroll': 'Renders only the visible rows of a long list.',

  // ── what vee-validate and v-model change ──
  'form/checkbox': 'A checkbox field with label, hint and validation message (vee-validate name or v-model).',
  Tabs: 'Tabs driven by a v-model or by the route.',
  'ui/form': 'Form item, label, description and message parts bound to vee-validate.',
};

const react = {
  // ── hooks ──
  'hooks/tableHelpers': 'Which table state to show (loading, error, rows, empty) and page navigation helpers.',
  'hooks/types': 'Types of the table and infinite-scroll hooks.',
  'hooks/useControllableState': 'State a parent may own (value + onChange) or leave to the component (defaultValue).',
  'hooks/useDarkTheme': 'The light/dark choice, saved, following the device until the user picks one.',
  'hooks/useDataInfiniteScroll': 'An infinite-scroll list over TanStack Query, for any backend pagination.',
  'hooks/useDataTable': 'A paginated table over TanStack Query, for any backend pagination.',
  'hooks/useDialog': 'Open/close state for a dialog.',
  'hooks/useFormMedia': 'Turns media field values into what the API expects on submit.',
  'hooks/useInfiniteScroll': 'Calls back when an element scrolls near its end, to load the next page.',
  'hooks/useNetwork': 'Online/offline state, with a callback when the connection drops.',
  'hooks/useTableState': 'Page, limit, sort, search and filters of a table, kept in one place.',
  'hooks/useUploadImage': 'A mutation that uploads files with the project uploader.',
  'hooks/useVirtualScroll': 'Renders only the visible rows of a long list.',

  // ── what react-hook-form and controlled props change ──
  'form/checkbox': 'A checkbox field with label, hint and validation message (react-hook-form name or value).',
  Tabs: 'Tabs driven by a value or by the route.',
  'ui/form': 'Form item, label, description and message parts bound to react-hook-form.',
  'utils/formErrors': 'Puts API field errors on a react-hook-form form (setFormErrors).',
};

export default { common, vue, react };
