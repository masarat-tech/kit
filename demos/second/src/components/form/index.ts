import InputText from './input-text/InputText.vue';
import Select from './select/Select.vue';
import PhoneInput from './phone/PhoneInput.vue';

export * from './types';

export const Field = {
  Text: InputText,
  Select: Select,
  Phone: PhoneInput,
};
