import Nav from '@/components/Nav/Nav';
import Story from '@/components/Story/Story';
import Intro from '@/components/Intro/Intro';
import Panels from '@/components/Panels/Panels';
import Rooms from '@/components/Rooms/Rooms';
import Moments from '@/components/Moments/Moments';
import Rates from '@/components/Rates/Rates';
import Footer from '@/components/Footer/Footer';
import PageMotion from '@/components/PageMotion';
import SchemaOrg from '@/components/SchemaOrg';

export default function Home() {
  return <>
    <SchemaOrg />
    <Nav />
    <main><Story /><Intro /><Panels /><Rooms /><Moments /><Rates /></main>
    <Footer />
    <PageMotion />
  </>;
}
