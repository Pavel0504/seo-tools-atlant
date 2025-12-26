import { useNavigation } from '../contexts/NavigationContext';
import DashboardPage from '../pages/modules/DashboardPage';
import HttpStatusPage from '../pages/modules/HttpStatusPage';
import RedirectsPage from '../pages/modules/RedirectsPage';
import RedirectChainsPage from '../pages/modules/RedirectChainsPage';
import RedirectLoopsPage from '../pages/modules/RedirectLoopsPage';
import TitleIssuesPage from '../pages/modules/TitleIssuesPage';
import MetaDescriptionPage from '../pages/modules/MetaDescriptionPage';
import H1IssuesPage from '../pages/modules/H1IssuesPage';
import CanonicalPage from '../pages/modules/CanonicalPage';
import ImageIssuesPage from '../pages/modules/ImageIssuesPage';
import IndexationPage from '../pages/modules/IndexationPage';
import InternalLinksPage from '../pages/modules/InternalLinksPage';
import ContentIssuesPage from '../pages/modules/ContentIssuesPage';
import XmlSitemapPage from '../pages/modules/XmlSitemapPage';
import StructuredDataPage from '../pages/modules/StructuredDataPage';
import HreflangPage from '../pages/modules/HreflangPage';
import TechnicalIssuesPage from '../pages/modules/TechnicalIssuesPage';
import SiteStructurePage from '../pages/modules/SiteStructurePage';
import IndexMonitoringPage from '../pages/modules/IndexMonitoringPage';
import CoreWebVitalsPage from '../pages/modules/CoreWebVitalsPage';
import SchemaMonitoringPage from '../pages/modules/SchemaMonitoringPage';

export default function ModuleRouter() {
  const { currentModule } = useNavigation();

  switch (currentModule) {
    case 'dashboard':
      return <DashboardPage />;
    case 'http-status':
      return <HttpStatusPage />;
    case 'redirects':
      return <RedirectsPage />;
    case 'redirect-chains':
      return <RedirectChainsPage />;
    case 'redirect-loops':
      return <RedirectLoopsPage />;
    case 'title-issues':
      return <TitleIssuesPage />;
    case 'meta-description':
      return <MetaDescriptionPage />;
    case 'h1-issues':
      return <H1IssuesPage />;
    case 'canonical':
      return <CanonicalPage />;
    case 'image-issues':
      return <ImageIssuesPage />;
    case 'indexation':
      return <IndexationPage />;
    case 'internal-links':
      return <InternalLinksPage />;
    case 'content-issues':
      return <ContentIssuesPage />;
    case 'xml-sitemap':
      return <XmlSitemapPage />;
    case 'structured-data':
      return <StructuredDataPage />;
    case 'hreflang':
      return <HreflangPage />;
    case 'technical-issues':
      return <TechnicalIssuesPage />;
    case 'site-structure':
      return <SiteStructurePage />;
    case 'index-monitoring':
      return <IndexMonitoringPage />;
    case 'core-web-vitals':
      return <CoreWebVitalsPage />;
    case 'schema-monitoring':
      return <SchemaMonitoringPage />;
    default:
      return <DashboardPage />;
  }
}
