import DOMPurify from "dompurify";

export function Comment({ text }) {
  return <p>{text}</p>; // a text, always
}

export function Wrong({ html }) {
  return <p dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Cleaned({ html }) {
  const clean = DOMPurify.sanitize(html);
  return <p dangerouslySetInnerHTML={{ __html: clean }} />;
}
