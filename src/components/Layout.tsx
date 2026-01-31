import type { Child } from "hono/jsx";
import { styles } from "../styles";
import { clientScript } from "../client-script";

type Props = {
  children: Child;
};

export const Layout = ({ children }: Props) => (
  <html lang="ja">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>LGTM view</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossorigin="anonymous"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap"
        rel="stylesheet"
      />
      <style>{styles}</style>
    </head>
    <body>
      {children}
      <script dangerouslySetInnerHTML={{ __html: clientScript }} />
    </body>
  </html>
);
