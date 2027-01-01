"use client";

import { Box, Card, CardContent, Typography, Button } from "@mui/material";
import {
  ContactPage,
  EmojiEvents,
  Download,
  OpenInNew,
} from "@mui/icons-material";
import { useCVTheme } from "../contexts";
import { documents } from "@/components/working-life/content";

interface AttachmentCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  pdfPath: string;
  downloadName: string;
}

const AttachmentCard = ({
  title,
  description,
  icon,
  pdfPath,
  downloadName,
}: AttachmentCardProps) => {
  return (
    <Card sx={{ flex: "1 1 300px", maxWidth: "400px" }}>
      <CardContent sx={{ textAlign: "center", py: 3 }}>
        <Box sx={{ color: "primary.main", mb: 2 }}>{icon}</Box>
        <Typography
          variant="h6"
          sx={{
            fontFamily: "Orbitron",
            fontWeight: 600,
            mb: 1,
          }}
        >
          {title}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mb: 2,
          }}
        >
          {description}
        </Typography>
        <Box
          sx={{
            display: "flex",
            gap: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Button
            variant="outlined"
            size="small"
            startIcon={<OpenInNew />}
            href={pdfPath}
            target="_blank"
            rel="noopener noreferrer"
          >
            View
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Download />}
            href={pdfPath}
            download={downloadName}
          >
            Download
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

const CVAttachmentCards = () => {
  const { showAttachments } = useCVTheme();

  if (!showAttachments) {
    return null;
  }

  return (
    <Box
      className="cv-no-print cv-attachments-section"
      sx={{
        mt: 4,
        p: 3,
        borderTop: 1,
        borderColor: "divider",
      }}
    >
      <Typography
        variant="h6"
        sx={{
          fontFamily: "Orbitron",
          textAlign: "center",
          mb: 3,
          letterSpacing: "0.05em",
        }}
      >
        Attached Documents
      </Typography>
      <Typography
        variant="body2"
        sx={{
          textAlign: "center",
          mb: 3,
          color: "text.secondary",
        }}
      >
        These documents will be appended to the PDF when downloading.
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 3,
          justifyContent: "center",
        }}
      >
        {documents
          .filter((doc) => doc.title === "References" || doc.title === "Certificates")
          .map((doc) => (
            <AttachmentCard
              key={doc.title}
              title={doc.title}
              description={doc.description}
              icon={
                doc.title === "References" ? (
                  <ContactPage sx={{ fontSize: 48 }} />
                ) : (
                  <EmojiEvents sx={{ fontSize: 48 }} />
                )
              }
              pdfPath={doc.downloadUrl}
              downloadName={doc.downloadAs}
            />
          ))}
      </Box>
    </Box>
  );
};

export default CVAttachmentCards;
