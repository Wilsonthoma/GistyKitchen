import ServicePageTemplate from "./services/ServicePageTemplate";

export default function ServiceDetailPage({
  serviceSlug = "weddings-receptions",
  ...rest
}) {
  return <ServicePageTemplate slug={serviceSlug} {...rest} />;
}