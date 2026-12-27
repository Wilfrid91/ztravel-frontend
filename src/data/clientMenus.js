/*import {
  FaSearchLocation,
  FaPlaneDeparture,
  FaStamp,
  FaStore,
  FaHandsHelping,
  FaCalculator,
  FaWallet,
  FaMoneyCheckAlt,
  FaCoins,
  FaDownload,
} from 'react-icons/fa' */

const icons = {
  searchLocation: '🔎',
  planeDeparture: '✈️',
  stamp: '📜',
  store: '🏬',
  handsHelping: '🤝',
  calculator: '🧮',
  wallet: '👛',
  client: '👤',
  moneyCheckAlt: '💳',
  coins: '🪙',
  download: '📥',
}

export const clientMenus = [
  {
    id: 'TAB1',
    title: 'Voyager seul en Chine',
    short: 'Voyager seul',
    icon: icons.searchLocation,
  },
  {
    id: 'TAB2',
    title: 'Départ pour la Chine',
    short: 'Jour du départ',
    icon: icons.planeDeparture,
  },
  {
    id: 'TAB3',
    title: 'Dédouanement au Bénin',
    short: 'Douane & AVD',
    icon: icons.stamp,
  },
  {
    id: 'TAB4',
    title: 'Produits Chine 2026',
    short: 'Fournisseurs',
    icon: icons.store,
  },
  {
    id: 'TAB5',
    title: 'Demander un accompagnement',
    short: 'Nous contacter',
    icon: icons.handsHelping,
  },
  {
    id: 'TAB8',
    title: 'recharger de jeton',
    short: 'Payer',
    icon: icons.coins,
  },
  {
    id: 'TAB6',
    title: 'Estimer vos frais',
    short: 'Simuler',
    icon: icons.calculator,
  },
  {
    id: 'TAB7',
    title: 'Espace Paiements & Jetons',
    short: 'Espace client',
    icon: icons.client,
    children: [
      {
        id: 'TAB7-TRANSACTIONS',
        title: 'Mes operations',
        short: 'Transactions',
        icon: icons.moneyCheckAlt,
      },
      {
        id: 'TAB7-JETONS',
        title: "Mes jetons d'impressions",
        short: 'Jetons',
        icon: icons.coins,
      },
      {
        id: 'TAB7-RECUS',
        title: 'Télécharger mes reçus',
        short: 'Reçus de paiement',
        icon: icons.download,
      },
    ],
  },
]
