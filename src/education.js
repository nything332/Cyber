// ============================================================
// Contenus éducatifs : défis, modules, glossaire, badges
// =================================================-----------

// ---------------------------------------------------------------------------
// 🎯 Défis anti-phishing : scénarios réalistes à choix multiples
// ---------------------------------------------------------------------------
export const CHALLENGES = [
  {
    id: 'colis',
    via: 'SMS · Colis-Monde',
    icon: '📦',
    text: 'Votre colis est bloqué à la douane. Régularisez pour 0,99 € sous 24h sinon le colis sera détruit : http://colis-remise.top/frais',
    choices: [
      {
        label: 'Cliquer et payer les 0,99 €',
        ok: false,
        why: 'Les douanes et La Poste ne réclament jamais de paiement par un lien de SMS. « colis-remise.top » n’est pas un domaine officiel : c’est l’arnaque classique du faux frais de livraison.',
      },
      {
        label: 'Vérifier soi-même sur laposte.fr ou dans l’application officielle',
        ok: true,
        why: '✅ Le bon réflexe : aller sur le service par vous-même. Si un colis réel existe, vous le verrez dans votre suivi officiel.',
      },
      {
        label: 'Répondre STOP au numéro pour ne plus recevoir de SMS',
        ok: false,
        why: 'Répondre confirme simplement que votre numéro est actif et validé… vous recevrez encore plus de SMS. Signalez plutôt le message sur 33700.',
      },
    ],
  },
  {
    id: 'paypal',
    via: 'E-mail · support@paypa1-secure.com',
    icon: '📧',
    text: 'Votre compte PayPal va être limité dans 12 heures. Confirmez votre identité immédiatement pour éviter le blocage définitif de vos fonds.',
    choices: [
      {
        label: 'Cliquer sur « Vérifier mon compte »',
        ok: false,
        why: 'Le domaine « paypa1-secure.com » imite PayPal (le 1 remplace le l). Vous seriez redirigé vers une fausse page qui vole votre mot de passe et votre code de double authentification.',
      },
      {
        label: 'Ouvrir paypal.com à la main et vérifier les notifications du compte',
        ok: true,
        why: '✅ Si votre compte est réellement menacé, l’alerte apparaîtra dans l’interface officielle. Le phishing joue sur la peur pour que vous n’ayez pas le temps de vérifier.',
      },
      {
        label: 'Transférer l’e-mail à tous vos contacts pour les avertir',
        ok: false,
        why: 'Vous propageriez l’arnaque (et peut-être le lien piégé) à votre entourage. Prévenez plutôt par un canal sûr : un appel ou un message que vous écrivez vous-même.',
      },
    ],
  },
  {
    id: 'banque',
    via: 'Appel entrant · « Votre Banque »',
    icon: '📞',
    text: '« Bonjour, suite à un débit suspect de 480 €, nous devons sécuriser votre compte. Nous venons de vous envoyer un code par SMS, pouvez-vous me le dicter ? »',
    choices: [
      {
        label: 'Dicter le code reçu par SMS',
        ok: false,
        why: '🔴 Jamais ! Ce code est votre second facteur d’authentification. En le donnant, vous livrez la clé de votre compte. Aucune banque ne demande un code reçu par SMS.',
      },
      {
        label: 'Raccrocher et rappeler le numéro officiel au dos de votre carte',
        ok: true,
        why: '✅ Parfait. En rappelant vous-même le vrai numéro, vous vous assurez que personne ne se fait passer pour votre banque. Le faux débit disparaîtra généralement de lui-même.',
      },
      {
        label: 'Demander à l’appelant de vous envoyer un e-mail de confirmation',
        ok: false,
        why: 'Les usurpateurs savent envoyer des e-mails officiels en copie. La seule vérification fiable est de rappeler vous-même le numéro officiel.',
      },
    ],
  },
  {
    id: 'famille',
    via: 'WhatsApp · « Maman » (nouveau numéro)',
    icon: '💬',
    text: 'Salut c’est moi, j’ai changé de numéro ! J’ai un souci urgent avec le garage, tu peux me faire un virement de 300 € ? Je te rembourse demain, je suis en réunion, réponds vite 🙏',
    choices: [
      {
        label: 'Appeler l’ancien numéro (ou un autre membre de la famille) pour vérifier',
        ok: true,
        why: '✅ C’est exactement l’escroquerie « faux proche » (arnaques aux faux proches). Un simple appel sur un numéro connu démonte 100 % de ces arnaques.',
      },
      {
        label: 'Répondre directement sur ce numéro « oui c’est parti »',
        ok: false,
        why: 'Vous validerez le virement à un inconnu. Le faux numéro a été volé ou généré : votre vraie mère ne le détient pas.',
      },
      {
        label: 'Faire le virement puis appeler pour être sûr',
        ok: false,
        why: 'Une fois l’argent parti, il est presque irrécupérable. Vérifiez TOUJOURS avant, jamais après. Et méfiez-vous de l’urgence : c’est le levier n°1 de ces arnaques.',
      },
    ],
  },
  {
    id: 'recrutement',
    via: 'E-mail · « Service Recrutement »',
    icon: '💼',
    text: 'Vous avez été retenu pour un entretien ! Ouvrez la pièce jointe « Offre_Stage_2026.pdf.html » pour consulter votre offre et confirmer votre présence sous 48h.',
    choices: [
      {
        label: 'Ouvrir la pièce jointe immédiatement',
        ok: false,
        why: '🔴 Un fichier « .pdf.html » est en réalité une page web : elle peut afficher un faux formulaire de connexion ou exécuter du code. Les macros et fichiers .html/.zip envoyés à froid sont des vecteurs classiques de rançongiciel.',
      },
      {
        label: 'Vérifier que l’adresse de l’expéditeur correspond au vrai domaine de l’entreprise',
        ok: true,
        why: '✅ Les entreprises légitimes envoient depuis leur propre domaine (@entreprise.com, pas @recrutement-entreprise.net). Si le doute persiste, appelez le service RH via le site officiel.',
      },
      {
        label: 'Ouvrir le fichier et activer les macros si Word le demande',
        ok: false,
        why: 'Activer les macros ou le contenu actif, c’est autoriser le document à exécuter des commandes. Aucun recruteur légitime n’en a besoin pour une offre.',
      },
    ],
  },
  {
    id: 'amende',
    via: 'SMS · « Amende Auto »',
    icon: '🚨',
    text: 'Non-respect du critère d’éligibilité : une amende de 80 € a été émise. Payez sous 72h pour éviter une majoration de 180 € : amende-paiement-fr.top/80',
    choices: [
      {
        label: 'Payer vite pour éviter la majoration',
        ok: false,
        why: '🔴 Le domaine « amende-paiement-fr.top » n’a rien à voir avec l’État. Vous perdrez 80 € et surtout vos données bancaires.',
      },
      {
        label: 'Consulter amendes.gouv.fr ou contacter l’organisme par son site officiel',
        ok: true,
        why: '✅ Les vraies amendes arrivent par courrier postal (et parfois par e-mail officiel avec votre numéro de réquisition). Vérifiez toujours sur un .gouv.fr.',
      },
      {
        label: 'Cliquer puis saisir sa carte pour « voir le détail de l’amende »',
        ok: false,
        why: 'C’est la finalité de l’arnaque : vos numéros de carte et le code de validation. En quelques heures, des paiements seront prélevés.',
      },
    ],
  },
  {
    id: 'wifi',
    via: 'Wi-Fi public · « Starbucks_Free »',
    icon: '📶',
    text: 'La page de connexion du Wi-Fi gratuit vous demande « votre e-mail et votre mot de passe messagerie pour accéder au réseau ».',
    choices: [
      {
        label: 'Saisir ses identifiants de messagerie',
        ok: false,
        why: '🔴 Un faux point d’attaque (evil twin) peut ainsi voler votre messagerie : c’est la porte d’entrée à tous vos autres comptes (réinitialisation de mots de passe incluse).',
      },
      {
        label: 'Passer en 4G/5G pour les opérations sensibles, ou utiliser un VPN',
        ok: true,
        why: '✅ Sur un réseau inconnu, on ne connecte jamais de compte sensible (banque, messagerie). La 4G coûte quelques mégaoctets et chiffre déjà les échanges.',
      },
      {
        label: 'Donner un e-mail factice mais le vrai mot de passe du compte pro',
        ok: false,
        why: 'Le piège fonctionne souvent parce qu’on « triche » sur un champ. Un faux réseau ne mérite AUCUN identifiant réel, même partiel.',
      },
    ],
  },
  {
    id: 'it',
    via: 'E-mail · direction-informatique@entreprise-secure.net',
    icon: '🖥️',
    text: 'Votre mot de passe expire dans 2 heures. Cliquez ci-dessous pour le conserver, sinon votre accès au poste de travail sera bloqué.',
    choices: [
      {
        label: 'Cliquer vite pour ne pas bloquer son travail',
        ok: false,
        why: '🔴 Le domaine « entreprise-secure.net » n’est pas celui de votre société. La page suivante copiera le formulaire de connexion : c’est le phishing interne.',
      },
      {
        label: 'Contacter le service informatique par le canal habituel (intranet, annuaire, numéro interne)',
        ok: true,
        why: '✅ Vérifier par un canal connu à l’avance coûte 30 secondes et déjoue toutes les fausses urgences internes.',
      },
      {
        label: 'Répondre à l’e-mail avec l’ancien mot de passe pour prouver son identité',
        ok: false,
        why: 'Personne n’a jamais besoin de votre mot de passe par e-mail — ni votre DSI, ni votre banque, ni un « support technique ».',
      },
    ],
  },
]

// ---------------------------------------------------------------------------
// 📚 Modules de leçons
// ---------------------------------------------------------------------------
export const MODULES = [
  {
    id: 'phishing',
    icon: '🎣',
    title: 'Reconnaître un phishing',
    summary: 'Expéditeur, urgence, liens, pièces jointes : les 4 piliers du faux message.',
    lessons: [
      {
        h: '1. L’expéditeur ne prouve rien',
        p: 'Un nom d’affichage se change en deux clics. Ce qui compte, c’est l’adresse complète : « paypal.com » ≠ « paypa1-secure.com » ≠ « service-paypal.com ». Survolez le lien (ou maintenez l’appui) pour voir la vraie destination avant de cliquer.',
      },
      {
        h: '2. L’urgence est leur arme',
        p: '« Sous 24 heures », « compte suspendu », « colis bloqué », « dernier avertissement » : on vous met la pression pour que vous agissiez sans réfléchir. Un vrai organisme vous laisse toujours le temps de vérifier.',
      },
      {
        h: '3. Les liens et pièces jointes piégés',
        p: 'Raccourcisseurs (bit.ly), faux domaines, fichiers « .pdf.html », « .zip » ou macros : ne téléchargez rien non sollicité. Une facture se consulte sur le site du fournisseur, pas dans une pièce jointe inattendue.',
      },
      {
        h: '4. On ne vous demande JAMAIS un secret',
        p: 'Ni mot de passe, ni code SMS, ni code de double authentification, ni numéro de carte complet. Si on vous le demande, c’est de l’usurpation, point.',
      },
    ],
    takeaway: 'En cas de doute : on ne clique pas, on tape l’adresse soi-même, et on rappelle le numéro officiel.',
    quiz: {
      q: 'Quel est le meilleur réflexe face à un SMS « votre compte sera bloqué dans 2h, cliquez ici » ?',
      options: [
        'Cliquer rapidement pour éviter le blocage',
        'Taper l’adresse officielle du service soi-même dans le navigateur',
        'Répondre au SMS pour demander si c’est sérieux',
      ],
      answer: 1,
      why: 'Aller par l’entrée officielle neutralise totalement le piège : si le problème existe, vous le verrez en vous connectant normalement.',
    },
  },
  {
    id: 'passwords',
    icon: '🔑',
    title: 'Mots de passe & double auth',
    summary: 'Passphrases, unicité, gestionnaire : la base d’un compte inviolable.',
    lessons: [
      {
        h: '1. La passphrase bat le mot de passe',
        p: '« cheval-marine-tuyau-42 » : 4 mots rares, impossible à deviner, facile à retenir. Un mot de passe comme « Football2024! » tombe en quelques secondes car il suit des schémas connus.',
      },
      {
        h: '2. Un identifiant unique partout',
        p: 'Le même mot de passe sur 10 sites = une seule fuite et vos 10 comptes sont perdus. C’est exactement ce que font les pirates avec les listes de fuites : tester vos anciens mots de passe partout.',
      },
      {
        h: '3. Le gestionnaire fait le travail',
        p: 'Un gestionnaire (ou le coffre-fort de CyberGuard) génère et retient des identifiants uniques : vous ne retenez qu’une seule phrase maîtresse, la plus longue et la plus personnelle.',
      },
      {
        h: '4. La 2FA double la porte',
        p: 'Un code à usage unique (comme dans l’onglet 2FA) bloque l’intrus même s’il a volé votre mot de passe. Préférez l’application à l’ SMS quand c’est possible.',
      },
    ],
    takeaway: 'Une phrase maîtresse longue + gestionnaire + 2FA = la combinaison qui résiste à 99 % des attaques.',
    quiz: {
      q: 'Pourquoi un même mot de passe partout est-il dangereux ?',
      options: [
        'Parce qu’il est plus court à taper',
        'Parce qu’une seule fuite suffit à compromettre tous vos comptes',
        'Parce que les sites le refusent',
      ],
      answer: 1,
      why: 'Les pirates testent automatiquement vos identifiants fuités sur des dizaines de services : c’est l’attaque « credential stuffing ».',
    },
  },
  {
    id: 'networks',
    icon: '📶',
    title: 'Réseaux & Wi-Fi publics',
    summary: 'Ce qui se passe sur un réseau ouvert, et comment s’en protéger.',
    lessons: [
      {
        h: '1. Un réseau public, c’est un réseau écouté',
        p: 'Sur un Wi-Fi de café ou de gare, l’opérateur du point d’attaque peut intercepter le trafic non chiffré, créer un faux réseau qui porte le vrai nom, ou redistribuer votre connexion.',
      },
      {
        h: '2. HTTPS aide, mais n’est pas magique',
        p: 'Le cadenas indique que le trafic est chiffré entre vous et le site. Il protège le contenu… mais pas le fait que vous soyez en train de vous connecter à votre banque, ni les sites sans HTTPS.',
      },
      {
        h: '3. Le réflexe 4G/VPN',
        p: 'Pour un compte sensible, préférez la connexion mobile chiffrée par défaut. Un VPN de confiance chiffre tout le trafic vers un serveur sûr — utile en hôtel ou en aéroport.',
      },
      {
        h: '4. Coupez ce qui ne sert pas',
        p: 'Désactivez le partage de fichiers, la connexion automatique aux réseaux ouverts et le Bluetooth en permanence : chaque service ouvert est une porte en plus.',
      },
    ],
    takeaway: 'Jamais de banque ni de messagerie sur un Wi-Fi inconnu sans VPN — la 4G est votre file d’urgence.',
    quiz: {
      q: 'Vous devez vous connecter à votre banque dans un café. Que faites-vous ?',
      options: [
        'Le Wi-Fi du café suffit, le site affiche HTTPS',
        'Vous utilisez la 4G/5G du téléphone (ou un VPN de confiance)',
        'Vous désactivez le pare-feu si le Wi-Fi est lent',
      ],
      answer: 1,
      why: 'HTTPS chiffre la page, mais un réseau hostile reste un risque (faux portail, injection de publicité, faux DNS). La 4G évite tout le problème.',
    },
  },
  {
    id: 'ransomware',
    icon: '💾',
    title: 'Rançongiciels & sauvegardes',
    summary: 'Comment un chiffrement malveillain fonctionne — et pourquoi sauvegarder gagne.',
    lessons: [
      {
        h: '1. Vos fichiers, pris en otage',
        p: 'Un rançongiciel chiffre documents, photos et sauvegardes connectées, puis exige une rançon (souvent en crypto-monnaie). Les fichiers ne sont pas « volés » : ils sont rendus illisibles sans la clé.',
      },
      {
        h: '2. La porte d’entrée habituelle',
        p: 'Pièce jointe piégée, logiciel non à jour, mot de passe faible sur un accès distant (RDP), faux support technique : 90 % des intrusions passent par une mise à jour oubliée ou un clic.',
      },
      {
        h: '3. La règle 3-2-1',
        p: '3 copies des données, sur 2 supports différents, dont 1 hors ligne (disque débranché ou cloud avec historique). Une sauvegarde connectée sera chiffrée avec le reste.',
      },
      {
        h: '4. Ne payez pas',
        p: 'Payer ne garantit rien (beaucoup de groupes récidivent) et finance le réseau. Les solutions de récupération existent sur nommage.gouv.fr et via les bases No More Ransom.',
      },
    ],
    takeaway: 'Une sauvegarde hors ligne récente transforme une catastrophe en simple réinstallation.',
    quiz: {
      q: 'Quelle sauvegarde résiste vraiment à un rançongiciel ?',
      options: [
        'Un disque dur laissé branché en permanence',
        'Une copie hors ligne / un cloud avec historique de versions',
        'Vos fichiers synchronisés en temps réel sur le NAS du salon',
      ],
      answer: 1,
      why: 'Tout ce qui reste connecté au système sera chiffré en même temps que vos originaux. La copie hors ligne (ou versionnée) est la seule à survivre.',
    },
  },
  {
    id: 'social',
    icon: '🎭',
    title: 'Ingénierie sociale',
    summary: 'Les 4 leviers psychologiques — et comment y résister.',
    lessons: [
      {
        h: '1. L’urgence',
        p: '« Répondez en 10 minutes », « votre compte se ferme » : empêcher la réflexion est le but. Prenez systématiquement 60 secondes — 99 % des pièges tombent à ce moment-là.',
      },
      {
        h: '2. L’autorité',
        p: '« La direction », « l’administration fiscale », « le service informatique » : personne ne vérifie naturellement un ordre qui vient d’en haut. Un appel de vérification remet tout en place.',
      },
      {
        h: '3. L’appât',
        p: 'Prix gagné, remboursement, job de rêve, photo de profil d’un prétendant : le gain promis doit être trop beau. Personne ne vous donne de l’argent ou un poste sans processus.',
      },
      {
        h: '4. La sympathie',
        p: 'Se faire passer pour un proche en détresse (« maman j’ai changé de numéro ») ou pour un collègue : l’émotion contourne le doute. Un appel sur un numéro connu suffit à tout déjouer.',
      },
    ],
    takeaway: 'Le secret n’est jamais partagé par message : on rappelle toujours sur un numéro vérifié soi-même.',
    quiz: {
      q: 'Quel est le levier le plus utilisé dans les arnaques aux faux proches ?',
      options: [
        'L’urgence et l’émotion (« je suis en réunion, réponds vite »)',
        'La curiosité scientifique',
        'Le prix du bitcoin',
      ],
      answer: 0,
      why: 'L’urgence empêche de vérifier, l’émotion (peur, affection) pousse à obéir. C’est pour cela que l’appel de vérification est si efficace.',
    },
  },
  {
    id: 'privacy',
    icon: '🕵️',
    title: 'Vie privée & métadonnées',
    summary: 'Ce que vos appareils disent de vous sans votre accord.',
    lessons: [
      {
        h: '1. Les métadonnées parlent',
        p: 'Date, appareil, réglages… et souvent les coordonnées GPS exactes sont embarquées dans vos photos. Avant de publier, vérifiez avec l’onglet Scanner de CyberGuard.',
      },
      {
        h: '2. Les permissions au compte-gouttes',
        p: 'Une lampe torch qui demande les contacts, un jeu qui réclame le micro : refusez. Révisez régulièrement les autorisations accordées dans les réglages du téléphone.',
      },
      {
        h: '3. Votre empreinte numérique',
        p: 'Pseudo, photos, commentaires, mots de passe réutilisés : ce qui reste en ligne après vous définit. Pensez à la règle des 3 minutes : si vous ne savez pas pourquoi une info est là, retirez-la.',
      },
      {
        h: '4. Vos droits',
        p: 'RGPD : vous pouvez demander la suppression de vos données à n’importe quel service (« droit à l’effacement »). Les listes de fuites montrent aussi pourquoi il faut un identifiant unique par compte.',
      },
    ],
    takeaway: 'Moins vous publiez, moins les autres savent — et une donnée retirée ne se retrouve pas toute seule.',
    quiz: {
      q: 'Que révèle une photo publiée avec ses métadonnées ?',
      options: [
        'Rien : les métadonnées sont invisibles donc inoffensives',
        'La date, l’appareil et souvent votre position GPS exacte',
        'Uniquement le nom du fichier',
      ],
      answer: 1,
      why: 'Invisible à l’œil, la métadonnée se lit en une seconde : elle peut indiquer votre domicile, votre heure de travail ou l’école de vos enfants.',
    },
  },
]

// ---------------------------------------------------------------------------
// 📖 Glossaire
// ---------------------------------------------------------------------------
export const GLOSSARY = [
  { t: 'Phishing', cat: 'Attaques', d: 'Hameçonnage : usurpation d’identité par message pour voler vos identifiants sur un faux site.' },
  { t: 'Smishing', cat: 'Attaques', d: 'Phishing par SMS ou messagerie instantanée (faux colis, fausses amendes, faux parents).' },
  { t: 'Vishing', cat: 'Attaques', d: 'Phishing par téléphone : un faux conseiller « banque » ou « support » vous demande des codes.' },
  { t: 'Rançongiciel', cat: 'Attaques', d: 'Logiciel qui chiffre vos fichiers et exige une rançon pour les rendre lisibles.' },
  { t: 'Ingénierie sociale', cat: 'Attaques', d: 'Manipulation psychologique (urgence, autorité, appât, sympathie) pour obtenir un secret ou un accès.' },
  { t: 'Logiciel espion (spyware)', cat: 'Attaques', d: 'Programme qui surveille discrètement votre activité (frappes, écrans, localisation).' },
  { t: 'Ver (worm)', cat: 'Attaques', d: 'Malware qui se répuit seul d’un appareil à l’autre, sans intervention de l’utilisateur.' },
  { t: 'Botnet', cat: 'Attaques', d: 'Réseau de machines infectées et pilotées à distance, souvent louées pour attaquer.' },
  { t: 'DDoS', cat: 'Attaques', d: 'Saturation d’un service par un flux massif de requêtes pour le rendre inaccessible.' },
  { t: 'Zero-day', cat: 'Attaques', d: 'Faille exploitée avant que le fabricant ne puisse publier de correctif : elle n’a « que zéro jour » de correction.' },
  { t: 'Fauteuil directeur', cat: 'Attaques', d: 'Fraude où un faux « dirigeant » ordonne un virement urgent au service comptable.' },
  { t: 'Double authentification (2FA)', cat: 'Protection', d: 'Un second facteur (code à usage unique) en plus du mot de passe : bloque les comptes volés.' },
  { t: 'Gestionnaire de mots de passe', cat: 'Protection', d: 'Coffre chiffré qui génère et retient des identifiants uniques — vous ne retenez qu’une phrase maîtresse.' },
  { t: 'Pare-feu (firewall)', cat: 'Protection', d: 'Barrière qui filtre le trafic entrant/sortant selon des règles pour bloquer les connexions non autorisées.' },
  { t: 'Correctif (patch)', cat: 'Protection', d: 'Mettre à jour = combler une faille connue. Une mise à jour non faite est une porte laissée ouverte.' },
  { t: 'Sauvegarde 3-2-1', cat: 'Protection', d: '3 copies, 2 supports différents, 1 hors ligne : la règle qui rend un rançongiciel inoffensif.' },
  { t: 'Antivirus', cat: 'Protection', d: 'Programme qui détecte des signatures et certains comportements malveillants — utile, mais pas une raison de ne pas mettre à jour.' },
  { t: 'VPN', cat: 'Réseaux', d: 'Tunnel chiffré vers un serveur : masque votre trafic face au réseau local (utile en Wi-Fi public).' },
  { t: 'HTTPS', cat: 'Réseaux', d: 'Version chiffrée d’HTTP (cadenas). Elle protège le contenu échangé avec le site.' },
  { t: 'Adresse IP', cat: 'Réseaux', d: 'Numéro qui identifie votre appareil sur un réseau ; elle peut trahir votre pays et votre fournisseur.' },
  { t: 'Cookie', cat: 'Réseaux', d: 'Petit fichier déposé par un site pour vous reconnaître ; peut être utilisé pour le pistage publicitaire.' },
  { t: 'Traqueur (tracker)', cat: 'Réseaux', d: 'Composant caché qui remonte votre navigation à des tiers (analyse, publicité, profilage).' },
  { t: 'Wi-Fi « evil twin »', cat: 'Réseaux', d: 'Faux point d’attaque qui porte le nom d’un réseau légitime pour capter vos connexions.' },
  { t: 'Chiffrement symétrique', cat: 'Cryptographie', d: 'Une seule clé chiffre et déchiffre (AES). Rapide, idéal pour les données — la clé doit rester secrète.' },
  { t: 'Chiffrement asymétrique', cat: 'Cryptographie', d: 'Une clé publique chiffre, la clé privée déchiffre (RSA, ECC). Sert à échanger des clés et à signer.' },
  { t: 'Hashage (empreinte)', cat: 'Cryptographie', d: 'Fonction à sens unique : un message → une empreinte unique. On ne peut pas la « déhasher » — d’où les listes de fuites testées en masse.' },
  { t: 'Salage (salt)', cat: 'Cryptographie', d: 'Grain aléatoire ajouté avant hashage pour rendre identiques deux mots de passe identiques… et inutiles les tables arc-en-ciel.' },
  { t: 'Certificat TLS/SSL', cat: 'Cryptographie', d: 'Vérifie l’identité d’un site (le cadenas). Un certificat gratuit valide bien l’identité technique, pas l’honnêteté du site.' },
  { t: 'Chiffrement de bout en bout', cat: 'Cryptographie', d: 'Seuls l’émetteur et le destinataire peuvent lire le message (Signal, WhatsApp) : même l’éditeur est exclu.' },
  { t: 'Donnée personnelle', cat: 'Vie privée', d: 'Toute info qui identifie directement ou indirectement une personne (nom, mail, IP, photo, empreinte).' },
  { t: 'RGPD', cat: 'Vie privée', d: 'Règles européennes sur vos données : consentement, accès, rectification et effacement sur demande.' },
  { t: 'Métadonnées', cat: 'Vie privée', d: '« Données sur les données » : date, appareil, GPS, auteur… souvent plus révélatrices que le contenu.' },
  { t: 'Empreinte numérique', cat: 'Vie privée', d: 'L’ensemble de vos traces en ligne (pseudo, photos, commentaires) : facile à remonter et difficile à effacer.' },
  { t: 'Fuite de données (breach)', cat: 'Vie privée', d: 'Base de comptes volés qui circule : si vous y figurez, changez le mot de passe concerné et partout où vous l’aviez réutilisé.' },
]

export const GLOSS_CATS = ['Tous', 'Attaques', 'Protection', 'Réseaux', 'Cryptographie', 'Vie privée']

// ---------------------------------------------------------------------------
// 🏅 Badges (calculés depuis les statistiques)
// ---------------------------------------------------------------------------
export function activityCount(s) {
  return (
    (s.pwChecks || 0) + (s.pwGens || 0) + (s.urlScans || 0) + (s.photoScans || 0) +
    (s.totpAdded || 0) + (s.challengeDone || 0)
  )
}

export const BADGES = [
  { icon: '🐣', name: 'Premier pas', desc: 'Utiliser un module de l’app', test: (s) => activityCount(s) > 0 },
  { icon: '🎲', name: 'Générateur', desc: 'Générer 5 mots de passe', test: (s) => (s.pwGens || 0) >= 5 },
  { icon: '🛡️', name: 'Traqueur', desc: 'Scanner 10 liens', test: (s) => (s.urlScans || 0) >= 10 },
  { icon: '🧠', name: 'Quiz 6/8', desc: '6 bonnes réponses au quiz', test: (s) => (s.quizBest || 0) >= 6 },
  { icon: '🏆', name: 'Quiz 8/8', desc: 'Quiz parfait', test: (s) => (s.quizBest || 0) >= 8 },
  { icon: '🎯', name: 'Défi 6/8', desc: '6 bons choix dans les défis', test: (s) => (s.challengeBest || 0) >= 6 },
  { icon: '🦅', name: 'Œil de lynx', desc: 'Défi parfait 8/8', test: (s) => (s.challengeBest || 0) >= 8 },
  { icon: '📚', name: 'Étudiant', desc: 'Valider 3 modules', test: (s) => (s.modulesRead || 0) >= 3 },
  { icon: '🎓', name: 'Diplômé', desc: 'Valider les 6 modules', test: (s) => (s.modulesRead || 0) >= 6 },
  { icon: '🗄️', name: 'Gardien', desc: 'Créer le coffre-fort', test: (s) => !!s.vault },
  { icon: '✅', name: 'Irréprochable', desc: 'Checklist complète', test: (s) => (s.checklist || 0) >= 8 },
  { icon: '🔍', name: 'Auditeur', desc: 'Auditer 3 photos', test: (s) => (s.photoScans || 0) >= 3 },
]
