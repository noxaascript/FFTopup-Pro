import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function FAQ() {
  const faqs = [
    {
      q: "How fast will I receive my diamonds?",
      a: "Most top-ups are processed instantly. In rare cases, it might take up to 5 minutes depending on the server load."
    },
    {
      q: "Is it safe to provide my Player UID?",
      a: "Yes, it is 100% safe. We only need your UID to deliver the diamonds. We never ask for your account password."
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept various payment methods including Credit/Debit Cards, E-Wallets (PayPal, GrabPay, Boost), and Bank Transfers."
    },
    {
      q: "I entered the wrong UID, can I get a refund?",
      a: "Unfortunately, once a top-up is successful, we cannot reverse the transaction or offer a refund. Please always double-check your UID before confirming."
    },
    {
      q: "Do you offer bonuses for first-time top-ups?",
      a: "Yes! Look out for packages with the 'Bonus' badge. These are usually available during special promotional events."
    },
    {
      q: "Why is my payment pending?",
      a: "Pending payments usually mean the bank or payment provider is processing the transaction. Please wait a few minutes and check your history."
    },
    {
      q: "How do I use a promo voucher?",
      a: "You can apply your promo voucher code at the checkout page before making a payment to enjoy a discount."
    },
    {
      q: "My diamonds haven't arrived after 30 minutes. What should I do?",
      a: "If your transaction status is 'completed' but you haven't received the diamonds, please contact our support team with your Invoice ID for immediate assistance."
    }
  ];

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <h1 className="text-3xl font-bold text-white mb-2 text-center">Frequently Asked Questions</h1>
      <p className="text-muted-foreground text-center mb-8">Everything you need to know about our service.</p>
      
      <Accordion type="single" collapsible className="w-full space-y-4">
        {faqs.map((faq, index) => (
          <AccordionItem key={index} value={`item-${index}`} className="bg-card border border-border rounded-lg px-4">
            <AccordionTrigger className="text-left font-medium hover:no-underline hover:text-orange-500">
              {faq.q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground pb-4">
              {faq.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
