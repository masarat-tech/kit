import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components';

const faq = [
  { id: 'install', question: 'How do I install a piece?', answer: 'Run kit add with its name. The files land in src/ and are yours.' },
  { id: 'update', question: 'What happens to files I changed?', answer: 'kit update keeps them and lists them, so you can merge the kit’s changes by hand.' },
  { id: 'remove', question: 'Can I remove a piece?', answer: 'kit remove deletes its files you did not edit, and its export lines.' },
];

export default function Demo() {
  return (
    <Accordion type="single" collapsible defaultValue="install" className="w-full max-w-lg">
      {faq.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
