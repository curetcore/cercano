import { Button, Heading, Text } from "@react-email/components";
import { EmailLayout, buttonStyle } from "./email-layout";

type WelcomeEmailProps = {
  name: string | null;
  appUrl: string;
};

export default function WelcomeEmail({ name, appUrl }: WelcomeEmailProps) {
  return (
    <EmailLayout preview="Te damos la bienvenida a Cercano. Así arrancas en cinco minutos.">
      <Heading as="h1" style={{ fontSize: "20px", margin: "0 0 16px" }}>
        Te damos la bienvenida a Cercano{name ? `, ${name}` : ""}
      </Heading>
      <Text style={{ fontSize: "14px", lineHeight: "22px" }}>
        Tres cosas ponen en marcha a la mayoría de los equipos en cinco minutos:
      </Text>
      <Text style={{ fontSize: "14px", lineHeight: "22px", margin: "0 0 4px" }}>
        1. Agrega a las cinco personas con las que más hablas ahora mismo.
      </Text>
      <Text style={{ fontSize: "14px", lineHeight: "22px", margin: "0 0 4px" }}>
        2. Crea un deal por cada oportunidad abierta y ponlo en la etapa correcta.
      </Text>
      <Text style={{ fontSize: "14px", lineHeight: "22px", margin: "0 0 16px" }}>
        3. Pon un seguimiento en todo lo que estás esperando. Te escribimos cuando venza.
      </Text>
      <Button href={appUrl} style={buttonStyle}>
        Abrir Cercano
      </Button>
      <Text style={{ color: "#71717a", fontSize: "12px", marginTop: "24px" }}>
        ¿Preguntas? Responde este correo; lo lee una persona de verdad.
      </Text>
    </EmailLayout>
  );
}
