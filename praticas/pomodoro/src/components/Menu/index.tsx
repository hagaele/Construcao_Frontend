import {
  HistoryIcon,
  HouseIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  LogOutIcon,
} from 'lucide-react';
import styles from './styles.module.css';
import { useState, useEffect, useContext } from 'react';
import { RouterLink } from '../RouterLink';
import { AuthContext } from '../../contexts/AuthContext/AuthContext';

type AvailableThemes = 'dark' | 'light';

export function Menu() {
  const { user, logout } = useContext(AuthContext);

  const [theme, setTheme] = useState<AvailableThemes>(() => {
    const storageTheme =
      (localStorage.getItem('theme') as AvailableThemes) || 'dark';
    return storageTheme;
  });

  const nextThemeIcon = {
    dark: <SunIcon />,
    light: <MoonIcon />,
  };

  function handleThemeChange(
    event: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
  ) {
    event.preventDefault();
    setTheme(prevTheme => {
      const nextTheme = prevTheme === 'dark' ? 'light' : 'dark';
      return nextTheme;
    });
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <nav className={styles.menu}>
      {user && (
        <span
          className={styles.menuLink}
          title={`Logado como ${user.name}`}
          aria-label={`Olá, ${user.name}`}
          style={{ fontSize: '0.8rem', cursor: 'default', opacity: 0.8 }}
        >
          Olá, {user.name}
        </span>
      )}

      <RouterLink
        className={styles.menuLink}
        href='/'
        aria-label='Ir para a Home'
        title='Ir para a Home'
      >
        <HouseIcon />
      </RouterLink>

      <RouterLink
        className={styles.menuLink}
        href='/history/'
        aria-label='Ver Histórico'
        title='Ver Histórico'
      >
        <HistoryIcon />
      </RouterLink>

      <RouterLink
        className={styles.menuLink}
        href='/settings/'
        aria-label='Configurações'
        title='Configurações'
      >
        <SettingsIcon />
      </RouterLink>

      <a
        className={styles.menuLink}
        href='#'
        aria-label='Mudar Tema'
        title='Mudar Tema'
        onClick={handleThemeChange}
      >
        {nextThemeIcon[theme]}
      </a>

      <a
        className={styles.menuLink}
        href='#'
        aria-label='Sair'
        title='Sair'
        onClick={e => { e.preventDefault(); logout(); }}
      >
        <LogOutIcon />
      </a>
    </nav>
  );
}
