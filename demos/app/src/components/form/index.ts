import { defineAsyncComponent } from 'vue';
import InputText from './input-text/InputText.vue';
import InputPassword from './input-password/InputPassword.vue';
import Select from './select/Select.vue';
import DatePicker from './date-picker/DatePicker.vue';
import PhoneInput from './phone/PhoneInput.vue';
import FileUploadSkeleton from './file-upload/FileUploadSkeleton.vue';

export * from './types';

export const Field = {
  Text: InputText,
  Password: InputPassword,
  Select: Select,
  DatePicker: DatePicker,
  Phone: PhoneInput,
  FileUpload: defineAsyncComponent({
    loader: () => import('./file-upload/FileUpload.vue'),
    loadingComponent: FileUploadSkeleton,
    delay: 0,
  }),
};
