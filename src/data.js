// Données de l'application : quiz, checklist, conseils

export const QUIZ = [
  {
    q: "Quel est le signe le plus clair d'un SMS de phishing ?",
    options: [
      "Le lien renvoie vers un domaine qui n'est pas celui de l'entreprise",
      "Le message contient votre prénom",
      "Le message est envoyé en dehors des heures de bureau",
    ],
    answer: 0,
    why: "Les usurpateurs raccourcissent ou détournent les liens. Vérifiez toujours le domaine réel avant de cliquer.",
  },
  {
    q: "Quel mot de passe est le plus robuste ?",
    options: [
      "Azerty123!",
      "Tr0ub4dor&3x9!q",
      "MonChat2020",
    ],
    answer: 1,
    why: "Long, mélangé, sans mot courant ni date : il résiste bien mieux aux attaques par dictionnaire.",
  },
  {
    q: "Que protège la double authentification (2FA) ?",
    options: [
      "Un second facteur (code à usage unique) en plus du mot de passe",
      "Votre téléphone contre les chutes",
      "La vitesse de votre connexion",
    ],
    answer: 0,
    why: "Même si votre mot de passe fuit, le code à usage unique empêche l'intrus de se connecter.",
  },
  {
    q: "Meilleure pratique pour gérer ses mots de passe ?",
    options: [
      "Un gestionnaire avec une phrase maîtresse unique et des mots de passe différents partout",
      "Le même mot de passe partout, modifié chaque mois",
      "Les noter dans un fichier texte non protégé",
    ],
    answer: 0,
    why: "Un seul mot de passe fort à retenir, des identifiants uniques et aléatoires pour chaque service.",
  },
  {
    q: "Un e-mail vous menace de suspendre votre compte « dans les 24 h ». Que faire ?",
    options: [
      "Taper vous-même l'adresse du site dans le navigateur pour vous connecter",
      "Cliquer sur le lien pour ne pas perdre l'accès",
      "Répondre directement avec vos identifiants",
    ],
    answer: 0,
    why: "L'urgence est l'arme des phishers. Allez sur le site par vous-même, jamais par le lien reçu.",
  },
  {
    q: "Pourquoi retirer les métadonnées GPS d'une photo avant de la publier ?",
    options: [
      "Elles révèlent votre position précise",
      "Elles ralentissent votre téléphone",
      "Elles contiennent votre mot de passe",
    ],
    answer: 0,
    why: "Les photos modernes embarquent la localisation exacte : maison, école, travail… Utilisez l'onglet Scanner pour les détecter.",
  },
  {
    q: "Qu'est-ce qu'un rançongiciel ?",
    options: [
      "Un logiciel qui chiffre vos données et demande une rançon",
      "Un antivirus gratuit",
      "Un type de mot de passe robuste",
    ],
    answer: 0,
    why: "La meilleure défense : des sauvegardes régulières et des mises à jour à jour appliquées.",
  },
  {
    q: "Wi-Fi public sans mot de passe dans un café : que faire ?",
    options: [
      "Éviter les comptes sensibles, préférer la 4G ou un VPN",
      "Tout va faire tant que le site affiche HTTPS",
      "Désactiver le pare-feu pour que ça aille plus vite",
    ],
    answer: 0,
    why: "HTTPS protège la donnée en transit mais un réseau hostile reste risqué : banque et mots de passe, c'est sur 4G.",
  },
]

export const CHECKLIST = [
  "Un mot de passe unique pour chaque compte",
  "La double authentification activée (2FA)",
  "Système et applications à jour",
  "Sauvegardes régulières de mes données",
  "Autorisations des applications vérifiées",
  "Pas de comptes sensibles sur du Wi-Fi public",
  "Appareil chiffré + code de déverrouillage fort",
  "Méfiance systématique des liens inattendus",
]

export const TIPS = [
  {
    icon: "🔑",
    title: "Phrase maîtresse",
    text: "Une phrase de 4 mots rares et improbable (« cheval-marine-tuyau-42 ») est plus forte — et plus simple à retenir — que « P@ssw0rd! ».",
  },
  {
    icon: "🛡️",
    title: "2FA partout",
    text: "Activez la double authentification sur la messagerie et la banque : c'est la mesure qui bloque le plus d'intrusions.",
  },
  {
    icon: "📦",
    title: "Colis et impôts",
    text: "Les faux SMS de livraison et de remboursement explosent : jamais de lien, allez sur l'officiel via votre navigateur.",
  },
  {
    icon: "🔄",
    title: "Mises à jour",
    text: "Les correctifs de sécurité colmatent des failles déjà exploitées. Activez les mises à jour automatiques.",
  },
  {
    icon: "💾",
    title: "Sauvegardes",
    text: "3-2-1 : 3 copies, 2 supports différents, 1 hors ligne. C'est ce qui rend un rançongiciel inoffensif.",
  },
  {
    icon: "👀",
    title: "Permissions",
    text: "Refusez l'accès à vos contacts/caméra/micro aux applications qui n'en ont pas besoin. Vérifiez régulièrement.",
  },
]

// Indice du conseil du jour (change chaque jour)
export function dailyTipIndex() {
  const now = new Date()
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000)
  return day % TIPS.length
}
