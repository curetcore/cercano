import { Button, Heading, Link, Text } from "@react-email/components";
import { EmailLayout, buttonStyle } from "./email-layout";

export type FollowUpItem = {
  title: string;
  /** De qué trata el recordatorio, p. ej. el nombre de un contacto o el título de un negocio. */
  context: string | null;
  url: string;
};

type FollowUpReminderEmailProps = {
  name: string | null;
  items: FollowUpItem[];
  remindersUrl: string;
};

export default function FollowUpReminderEmail({ name, items, remindersUrl }: FollowUpReminderEmailProps) {
  const count = items.length;
  return (
    <EmailLayout preview={count === 1 ? `Seguimiento: ${items[0]?.title}` : `${count} seguimientos para hoy`}>
      <Heading as="h1" style={{ fontSize: "20px", margin: "0 0 16px" }}>
        {name ? `Buenos días, ${name}.` : "Buenos días."} {count === 1 ? "Tienes un seguimiento pendiente." : `Tienes ${count} seguimientos pendientes.`}
      </Heading>
      {items.map((item) => (
        <Text key={item.url + item.title} style={{ fontSize: "14px", margin: "0 0 8px" }}>
          <Link href={item.url} style={{ color: "#4f46e5", fontWeight: 600 }}>
            {item.title}
          </Link>
          {item.context ? ` · ${item.context}` : null}
        </Text>
      ))}
      <Button href={remindersUrl} style={{ ...buttonStyle, marginTop: "16px" }}>
        Abrir tus seguimientos
      </Button>
    </EmailLayout>
  );
}
