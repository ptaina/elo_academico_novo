import { Hero } from './Components/Hero/Hero';
import { Stats } from './Components/Stats/Stats';
import styles from './Home.module.css'; 

export function Home() {
  return (
    <main className={styles.homeContainer}>
      <Hero />
      <Stats />
    </main>
  );
}