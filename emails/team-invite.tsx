import { Button, Heading, Text } from "@react-email/components";
import { EmailLayout, buttonStyle } from "./email-layout";

type TeamInviteEmailProps = {
  inviterName: string;
  workspaceName: string;
  acceptUrl: string;
};

export default function TeamInviteEmail({ inviterName, workspaceName, acceptUrl }: TeamInviteEmailProps) {
  return (
    <EmailLayout preview={`${inviterName} te invitó a ${workspaceName} en Cercano`}>
      <Heading as="h1" style={{ fontSize: "20px", margin: "0 0 16px" }}>
        Únete a {workspaceName} en Cercano
      </Heading>
      <Text style={{ fontSize: "14px", lineHeight: "22px" }}>
        {inviterName} te invitó a compartir contactos, negocios y seguimientos con el equipo. Entra con tu
        cuenta de Google para aceptar.
      </Text>
      <Button href={acceptUrl} style={buttonStyle}>
        Aceptar invitación
      </Button>
      <Text style={{ color: "#71717a", fontSize: "12px", marginTop: "24px" }}>
        Este enlace sirve por 7 días. Si no lo esperabas, puedes ignorar este correo.
      </Text>
    </EmailLayout>
  );
}
