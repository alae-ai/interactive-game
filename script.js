'use strict';

/* =====================================================================
   1. CONFIGURATION CENTRALISÉE
   Modifiez ici les valeurs de départ, les seuils et les indicateurs.
   ===================================================================== */
const CONFIG = {
  totalSteps: 9,
  firstVariant: 's1_crisis',
  initialState: { trust: 60, cohesion: 60, clarity: 60, progress: 30 },
  indicators: [
    {
      key: 'trust', label: 'Confiance', short: 'Sécurité psychologique',
      icon: 'trust', color: '#7c9cff',
      description: "Sentiment de sécurité et de confiance entre les membres de l'équipe. Elle permet de poser une question ou d'exprimer un désaccord sans craindre une sanction."
    },
    {
      key: 'cohesion', label: 'Cohésion', short: 'Capacité à collaborer',
      icon: 'cohesion', color: '#c084fc',
      description: "Capacité de l'équipe à collaborer malgré les différences. Une cohésion élevée ne signifie pas être d'accord, mais savoir construire avec les désaccords."
    },
    {
      key: 'clarity', label: 'Clarté', short: 'Qualité de la transmission',
      icon: 'clarity', color: '#22d3ee',
      description: "Qualité de la transmission et de la compréhension des informations. Elle dépend du message, du canal choisi, du bruit et de la vérification par le feedback."
    },
    {
      key: 'progress', label: 'Avancement', short: 'Progression vers la livraison',
      icon: 'progress', color: '#34d399',
      description: "Capacité de l'équipe à progresser vers la livraison. Un avancement élevé ne garantit pas une équipe en bonne santé : il peut coûter cher en confiance."
    }
  ],
  endings: {
    order: ['collaborative', 'tension', 'fragile', 'difficulty'],
    thresholds: {
      collaborative: { trust: 68, cohesion: 68, clarity: 62, progress: 62 },
      tension: { progress: 62 },
      fragile: { trust: 52, cohesion: 52, clarity: 50 },
      difficulty: { average: 50, lowCount: 2, lowValue: 45, criticalTrust: 40, criticalCohesion: 40 }
    }
  }
};

/* =====================================================================
   2. PERSONNAGES (profils pédagogiques fictifs)
   ===================================================================== */
const CHARACTERS = {
  youssef: {
    name: 'Youssef', role: "L'analytique", initials: 'Y', color: '#7c9cff',
    traits: ['Logique', 'Méthodique', 'Attentif aux détails'],
    need: "A besoin de données, d'arguments précis et de comprendre le pourquoi d'une décision.",
    quote: "Je veux comprendre sur quoi on se base pour décider."
  },
  sara: {
    name: 'Sara', role: 'La créative', initials: 'S', color: '#c084fc',
    traits: ['Imaginative', 'Ouverte aux idées', 'Aime expérimenter'],
    need: "A besoin de liberté d'action et d'un espace pour tester ses idées.",
    quote: "Et si on essayait une approche différente ?"
  },
  amine: {
    name: 'Amine', role: 'Le réservé', initials: 'A', color: '#34d399',
    traits: ['Réfléchi', 'Discret', 'Écoute avant de parler'],
    need: "A besoin de temps pour réfléchir et préfère s'exprimer sans être mis sous pression devant tous.",
    quote: "Je préfère réfléchir avant de parler."
  },
  lina: {
    name: 'Lina', role: 'La sociable', initials: 'L', color: '#fbbf24',
    traits: ['Expressive', 'Communicative', 'Aime le collectif'],
    need: "A besoin d'échanges et de contacts. Elle peut parfois monopoliser la parole sans le vouloir.",
    quote: "On en parle ensemble ?"
  },
  karim: {
    name: 'Karim', role: "L'orienté action", initials: 'K', color: '#fb7185',
    traits: ['Direct', 'Pragmatique', 'Aime avancer vite'],
    need: "A besoin d'objectifs concrets et d'échéances. Les discussions trop longues l'impatientent.",
    quote: "On avance et on ajustera après."
  }
};

/* =====================================================================
   3. FINALITÉS, CLIMAT ET LECTURES
   ===================================================================== */
const ENDINGS = {
  collaborative: {
    id: 'collaborative', rank: 1, accent: '#34d399',
    badge: 'Fin 1 sur 4 · La diversité devient une force',
    title: "L'équipe collaborative",
    tagline: 'Le projet est livré, et l’équipe sait pourquoi elle a réussi.',
    narrative:
      "Malgré les différences de personnalité, vous avez réussi à construire une équipe capable de s'écouter, de communiquer et de collaborer. Les différences sont devenues une force : la rigueur de Youssef, l'innovation de Sara, la profondeur d'Amine, le lien de Lina et l'élan de Karim ont trouvé leur place. Le projet est livré dans de bonnes conditions, et surtout, l'équipe sait pourquoi elle a réussi.",
    lessons: [
      { title: 'Écouter avant de décider', text: "L'écoute active ne fait pas perdre du temps : elle évite de décider sur des informations incomplètes." },
      { title: 'Adapter le message au récepteur', text: "Un même contenu ne se transmet pas de la même façon à un profil analytique, créatif, réservé, sociable ou orienté action." },
      { title: 'Faire du feedback un rituel', text: "Une critique devient constructive lorsqu'elle porte sur des faits, laisse une place à la réponse et débouche sur une action." }
    ]
  },
  tension: {
    id: 'tension', rank: 2, accent: '#fbbf24',
    badge: 'Fin 2 sur 4 · Livré, mais fragilisé',
    title: "L'équipe sous tension",
    tagline: 'Le projet avance, la collaboration reste fragile.',
    narrative:
      "Le projet avance, mais plusieurs problèmes de communication persistent. Les résultats sont là, mais la collaboration reste fragile. L'équipe a appris à livrer sous pression, pas encore à travailler ensemble. Certaines décisions ont produit des résultats à court terme au prix d'une confiance entamée.",
    lessons: [
      { title: "L'avancement ne suffit pas", text: "Un projet peut être livré pendant que la confiance, la cohésion ou la clarté se dégradent. Ces indicateurs mesurent la capacité à travailler ensemble demain." },
      { title: 'Nommer les désaccords tôt', text: "Un conflit ignoré ou étouffé ne disparaît pas : il revient sous forme de retrait, de rumeur ou de baisse d'engagement." },
      { title: 'Réparer fait partie du travail', text: "Reconnaître une erreur, reformuler une critique ou prendre le temps d'un feedback n'est pas un luxe : c'est ce qui rend la performance durable." }
    ]
  },
  fragile: {
    id: 'fragile', rank: 3, accent: '#7c9cff',
    badge: 'Fin 3 sur 4 · L’humain préservé, le délai manqué',
    title: "L'équipe préservée, le projet inachevé",
    tagline: 'Le climat est resté sain, mais le temps a manqué.',
    narrative:
      "Le climat est resté humain et les échanges plutôt sains, mais le temps a manqué. Le projet n'est pas totalement prêt. La qualité de la communication a protégé l'équipe, sans suffire à tenir le délai. Il reste des fonctionnalités à stabiliser et des arbitrages à assumer plus tôt.",
    lessons: [
      { title: "Écouter sans renoncer à arbitrer", text: "Prendre le temps du dialogue est utile, à condition de fixer un cadre et un moment pour décider." },
      { title: 'Le temps est une ressource de communication', text: "Une réunion trop longue, un débat sans limite ou une décision reportée coûtent de l'avancement à toute l'équipe." },
      { title: "Arbitrer, c'est aussi expliquer", text: "Une décision comprise et acceptée fait gagner plus de temps qu'une décision imposée puis contestée." }
    ]
  },
  difficulty: {
    id: 'difficulty', rank: 4, accent: '#fb7185',
    badge: 'Fin 4 sur 4 · Le projet en difficulté',
    title: 'Le projet en difficulté',
    tagline: "Les différences n'ont pas été suffisamment prises en compte.",
    narrative:
      "Les incompréhensions, les tensions et le manque de coordination ont empêché l'équipe d'atteindre ses objectifs. Les différences n'ont pas été suffisamment prises en compte. Chacun a travaillé, mais pas toujours dans la même direction : l'information s'est perdue, la confiance s'est érodée et le projet n'a pas pu être livré dans de bonnes conditions.",
    lessons: [
      { title: "Le silence n'est pas l'absence d'idées", text: "Un membre discret peut détenir une information clé. Encore faut-il lui offrir un cadre où il peut s'exprimer." },
      { title: "Un message n'est compris que s'il est vérifié", text: "Émetteur, récepteur, canal, bruit et feedback : sans vérification de la compréhension, chacun repart avec sa propre interprétation." },
      { title: 'La pression sans sécurité détruit la coopération', text: "Chercher un responsable ou imposer sans écouter peut accélérer un instant, mais fait baisser la confiance et la qualité des décisions." }
    ]
  }
};

const APPROACH_LABELS = {
  direct: { label: 'Décision et efficacité', plural: 'Décisions rapides et directives' },
  dialogue: { label: 'Écoute et cadre partagé', plural: 'Écoute, dialogue et cadre partagé' },
  eviter: { label: 'Contournement des tensions', plural: 'Tensions contournées ou reportées' },
  mixte: { label: 'Approche équilibrée', plural: 'Alternance des registres' }
};

const STYLE_TEXT = {
  direct: "Votre parcours a souvent privilégié la décision rapide et l'efficacité. C'est une force quand le cadre est clair ; cela devient un coût quand l'équipe n'est pas associée.",
  dialogue: "Votre parcours a souvent privilégié l'écoute et le cadre partagé. Cette posture construit la confiance ; elle demande d'être accompagnée d'arbitrages explicites pour ne pas perdre de temps.",
  eviter: "Votre parcours a parfois contourné les tensions plutôt que de les traiter. Les problèmes non nommés ont continué à peser sur l'équipe.",
  mixte: "Votre parcours a alterné les registres, sans stratégie dominante. C'est une richesse potentielle : elle devient une force quand chaque décision est justifiée par la situation."
};

/* =====================================================================
   4. DONNÉES NARRATIVES — ÉTAPES 1 À 4
   Chaque variante possède 3 choix. Chaque choix définit :
   - son texte, sa conséquence, son impact ;
   - ses 4 variations d'indicateurs ;
   - la variante suivante (`next`) ou null à l'étape 9.
   ===================================================================== */
const VARIANTS = {};

Object.assign(VARIANTS, {
  /* ---------------- ÉTAPE 1 ---------------- */
  s1_crisis: {
    id: 's1_crisis', stage: 1, scene: 'Lundi, 9 h 02 — Salle de projet', title: 'La réunion de crise',
    arrival: '',
    characters: ['youssef', 'sara', 'amine', 'lina', 'karim'],
    situation:
      "La livraison est prévue vendredi. Ce matin, le tableau de suivi affiche trois jours de retard. Youssef a préparé un rapport, Sara propose de revoir une partie de l'interface, Karim veut livrer coûte que coûte, Lina tente de détendre l'atmosphère et Amine n'a encore rien dit. Les explications se croisent sans vraiment se rejoindre.",
    question: "Comment commencez-vous la réunion ?",
    choices: [
      {
        id: 's1_a', letter: 'A', approach: 'direct',
        label: 'Imposer immédiatement une nouvelle répartition des tâches.',
        short: 'Imposer une nouvelle répartition des tâches',
        decision: "Vous avez imposé une nouvelle répartition des tâches, sans ouvrir le débat.",
        consequence: "L'équipe exécute les consignes, mais Youssef et Sara s'opposent aussitôt sur les priorités : fiabilité contre innovation.",
        impact: "L'avancement gagne un peu de terrain, mais la confiance et la cohésion se fragilisent.",
        deltas: { trust: -10, cohesion: -5, clarity: 5, progress: 10 },
        next: 's2_impose'
      },
      {
        id: 's1_b', letter: 'B', approach: 'dialogue',
        label: "Donner la parole à chacun pour comprendre les difficultés.",
        short: 'Donner la parole à chaque membre',
        decision: "Vous avez ouvert la réunion en donnant la parole à chaque membre.",
        consequence: "Chacun expose ses contraintes. Deux propositions contradictoires apparaissent : stabiliser l'existant ou repenser une fonctionnalité clé.",
        impact: "L'équipe se sent écoutée, mais le temps disponible diminue.",
        deltas: { trust: 10, cohesion: 5, clarity: 5, progress: -5 },
        next: 's2_ecoute'
      },
      {
        id: 's1_c', letter: 'C', approach: 'eviter',
        label: 'Chercher les personnes responsables du retard.',
        short: 'Chercher les responsables du retard',
        decision: "Vous avez commencé par chercher les responsables du retard.",
        consequence: "Les regards se baissent. Amine se referme et cesse de participer à la discussion.",
        impact: "La pression monte et la confiance chute ; personne ne veut plus prendre de risque.",
        deltas: { trust: -15, cohesion: -10, clarity: -5, progress: -5 },
        next: 's2_blame'
      }
    ]
  },

  /* ---------------- ÉTAPE 2 ---------------- */
  s2_impose: {
    id: 's2_impose', stage: 2, scene: 'Lundi, 10 h 15 — Après la répartition imposée', title: 'Deux priorités, une seule équipe',
    arrival: "La nouvelle organisation est affichée. Personne ne conteste ouvertement, mais deux visions du projet se heurtent déjà.",
    characters: ['youssef', 'sara', 'karim'],
    situation:
      "Youssef insiste : il faut d'abord sécuriser les fonctions existantes. Sara estime qu'il faut retravailler l'écran principal, devenu peu intuitif. Chacun a des arguments. Karim soupire : « On ne peut pas avancer dans deux directions. »",
    question: "Comment réagissez-vous face à ce désaccord ?",
    choices: [
      {
        id: 's2_impose_a', letter: 'A', approach: 'direct',
        label: 'Trancher en faveur de la solution la plus sûre.',
        short: 'Trancher pour la solution la plus sûre',
        decision: "Vous avez tranché en faveur de la solution la plus sûre.",
        consequence: "Youssef est rassuré et se remet au travail. Sara continue, mais avec le sentiment que sa vision n'a pas été considérée.",
        impact: "Le projet avance et la clarté progresse, mais la cohésion se dégrade.",
        deltas: { trust: -6, cohesion: -4, clarity: 6, progress: 9 },
        next: 's3_tension'
      },
      {
        id: 's2_impose_b', letter: 'B', approach: 'dialogue',
        label: 'Comparer les deux propositions à partir de critères communs.',
        short: 'Comparer les deux propositions sur des critères communs',
        decision: "Vous avez comparé les deux propositions selon des critères partagés : risque, impact utilisateur et temps.",
        consequence: "Le débat devient plus factuel. Sara accepte de réduire son idée à une amélioration ciblée ; Youssef reconnaît un point pertinent.",
        impact: "La confiance et la cohésion progressent, mais la décision prend du temps.",
        deltas: { trust: 7, cohesion: 7, clarity: 7, progress: 4 },
        next: 's3_debate'
      },
      {
        id: 's2_impose_c', letter: 'C', approach: 'eviter',
        label: 'Laisser Youssef et Sara régler cela entre eux.',
        short: 'Laisser Youssef et Sara régler leur désaccord',
        decision: "Vous avez laissé Youssef et Sara régler leur désaccord seuls.",
        consequence: "La discussion s'envenime. Chacun campe sur sa position et l'équipe assiste à un échange de plus en plus tendu.",
        impact: "La clarté baisse et le climat se dégrade ; le projet n'avance pas vraiment.",
        deltas: { trust: -5, cohesion: -3, clarity: -6, progress: -2 },
        next: 's3_tension'
      }
    ]
  },

  s2_ecoute: {
    id: 's2_ecoute', stage: 2, scene: 'Lundi, 10 h 20 — Après le tour de table', title: 'Deux solutions sur la table',
    arrival: "Le tour de table a libéré la parole. Deux solutions concurrentes sont maintenant posées sur la table.",
    characters: ['sara', 'youssef', 'lina'],
    situation:
      "Sara propose de repenser l'expérience utilisateur avant la livraison. Youssef répond qu'il reste trop peu de temps et que les tests de stabilité sont prioritaires. Lina craint que le public ne perçoive pas la valeur du produit si l'interface reste confuse.",
    question: "Comment arbitrez-vous entre les deux propositions ?",
    choices: [
      {
        id: 's2_ecoute_a', letter: 'A', approach: 'direct',
        label: 'Choisir rapidement la proposition la plus réalisable.',
        short: 'Choisir rapidement la proposition la plus réalisable',
        decision: "Vous avez choisi rapidement la proposition la plus réalisable.",
        consequence: "La décision est claire, mais Sara se sent mise de côté et ralentit son engagement.",
        impact: "L'avancement progresse ; la confiance et la cohésion reculent légèrement.",
        deltas: { trust: -4, cohesion: -2, clarity: 4, progress: 8 },
        next: 's3_tension'
      },
      {
        id: 's2_ecoute_b', letter: 'B', approach: 'dialogue',
        label: "Faire émerger une synthèse : une amélioration ciblée, sans tout refaire.",
        short: 'Construire une synthèse : une amélioration ciblée',
        decision: "Vous avez poussé l'équipe à construire une synthèse : une amélioration ciblée, testée et limitée dans le temps.",
        consequence: "Sara et Youssef trouvent un terrain d'entente. L'équipe repart avec une priorité commune.",
        impact: "La confiance et la cohésion progressent nettement ; l'avancement reste mesuré.",
        deltas: { trust: 8, cohesion: 8, clarity: 6, progress: 3 },
        next: 's3_debate'
      },
      {
        id: 's2_ecoute_c', letter: 'C', approach: 'eviter',
        label: 'Reporter la décision à plus tard pour ne froisser personne.',
        short: 'Reporter la décision pour ne froisser personne',
        decision: "Vous avez reporté la décision pour éviter de froisser l'un ou l'autre.",
        consequence: "Chacun repart avec sa propre interprétation de la priorité. Le flou s'installe.",
        impact: "La clarté chute et l'avancement ralentit ; les tensions restent sous la surface.",
        deltas: { trust: -6, cohesion: -4, clarity: -8, progress: -5 },
        next: 's3_silence'
      }
    ]
  },

  s2_blame: {
    id: 's2_blame', stage: 2, scene: 'Lundi, 10 h 25 — Après la recherche de responsables', title: "Le silence d'Amine",
    arrival: "Depuis que vous avez cherché des responsables, Amine ne participe plus. Son regard fuit la table.",
    characters: ['amine', 'lina', 'karim'],
    situation:
      "Amine, d'ordinaire discret, avait préparé une note sur un problème de sécurité. Il ne la présente plus. Lina le remarque et hésite à intervenir. Karim, lui, veut repartir immédiatement sur le planning.",
    question: "Que faites-vous face au retrait d'Amine ?",
    choices: [
      {
        id: 's2_blame_a', letter: 'A', approach: 'dialogue',
        label: 'Reconnaître publiquement que la recherche de responsables était maladroite.',
        short: 'Reconnaître publiquement la maladresse',
        decision: "Vous avez reconnu publiquement que la recherche de responsables avait braqué l'équipe.",
        consequence: "Amine relève la tête. La tension baisse, mais le malaise reste présent.",
        impact: "La confiance se répare en partie ; le projet reprend lentement.",
        deltas: { trust: 6, cohesion: 5, clarity: 3, progress: 2 },
        next: 's3_tension'
      },
      {
        id: 's2_blame_b', letter: 'B', approach: 'dialogue',
        label: "Proposer à Amine un entretien individuel, sans pression.",
        short: 'Proposer à Amine un entretien individuel',
        decision: "Vous avez proposé à Amine un entretien individuel, sans pression.",
        consequence: "Amine partage sa note : un problème de sécurité jusqu'ici ignoré. Il accepte de le présenter au groupe à sa manière.",
        impact: "La confiance et la cohésion remontent ; une nouvelle priorité apparaît.",
        deltas: { trust: 8, cohesion: 6, clarity: 4, progress: 2 },
        next: 's3_debate'
      },
      {
        id: 's2_blame_c', letter: 'C', approach: 'eviter',
        label: 'Continuer la réunion sans lui : le retard est prioritaire.',
        short: 'Continuer la réunion sans Amine',
        decision: "Vous avez continué la réunion sans Amine, au nom du retard.",
        consequence: "Amine reste en retrait. Une information importante manque désormais aux décisions.",
        impact: "L'avancement ne progresse presque pas et la confiance s'effrite.",
        deltas: { trust: -8, cohesion: -6, clarity: -3, progress: 3 },
        next: 's3_silence'
      }
    ]
  },

  /* ---------------- ÉTAPE 3 ---------------- */
  s3_tension: {
    id: 's3_tension', stage: 3, scene: 'Lundi, 14 h — La salle de réunion', title: "Le choc des approches",
    arrival: "L'après-midi, la tension entre Youssef et Sara devient visible. Leurs deux approches structurent désormais chaque échange.",
    characters: ['youssef', 'sara', 'karim'],
    situation:
      "Youssef présente un tableau de risques très détaillé. Sara répond par une maquette rapide et intuitive. Karim s'impatiente : « On choisit maintenant ou on ne livre pas. » L'équipe attend votre arbitrage.",
    question: "Comment gérez-vous ce désaccord de fond ?",
    choices: [
      {
        id: 's3_tension_a', letter: 'A', approach: 'direct',
        label: 'Imposer la solution la plus sûre et passer à l’exécution.',
        short: 'Imposer la solution la plus sûre',
        decision: "Vous avez imposé la solution la plus sûre pour sortir de l'impasse.",
        consequence: "L'équipe exécute, mais Sara se désengage de la discussion et Youssef devient le seul référent technique.",
        impact: "L'avancement progresse ; la cohésion et la confiance baissent.",
        deltas: { trust: -5, cohesion: -5, clarity: 5, progress: 8 },
        next: 's4_amine_pressure'
      },
      {
        id: 's3_tension_b', letter: 'B', approach: 'dialogue',
        label: 'Créer un cadre commun : critères, limites et test rapide.',
        short: 'Créer un cadre commun et tester rapidement',
        decision: "Vous avez créé un cadre commun : critères partagés, limites de temps et test rapide.",
        consequence: "Youssef et Sara confrontent leurs hypothèses sans s'attaquer. Une solution hybride émerge.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement reste mesuré.",
        deltas: { trust: 7, cohesion: 7, clarity: 6, progress: 4 },
        next: 's4_amine_ideas'
      },
      {
        id: 's3_tension_c', letter: 'C', approach: 'eviter',
        label: 'Laisser les deux membres régler seuls leur désaccord.',
        short: 'Laisser Youssef et Sara régler seuls le désaccord',
        decision: "Vous avez laissé Youssef et Sara régler leur désaccord sans cadre.",
        consequence: "La discussion tourne en boucle. Les autres membres se retirent peu à peu de la décision.",
        impact: "La clarté et la cohésion chutent ; le projet perd du temps.",
        deltas: { trust: -4, cohesion: -4, clarity: -5, progress: -3 },
        next: 's4_amine_absent'
      }
    ]
  },

  s3_debate: {
    id: 's3_debate', stage: 3, scene: 'Lundi, 14 h — Après la synthèse', title: 'Une idée prometteuse, un risque réel',
    arrival: "La synthèse a ouvert une piste. Mais une question technique menace de tout remettre en cause.",
    characters: ['sara', 'youssef', 'amine'],
    situation:
      "Sara propose une amélioration visuelle forte, jugée prometteuse par Lina. Youssef signale qu'elle pourrait ralentir l'application sur les machines de l'université. Amine, qui a testé la version actuelle, a relevé un détail que personne n'avait vu.",
    question: "Comment avancez-vous sur cette proposition ?",
    choices: [
      {
        id: 's3_debate_a', letter: 'A', approach: 'direct',
        label: 'Trancher pour la version fiable, sans expérimenter.',
        short: 'Trancher pour la version fiable',
        decision: "Vous avez tranché pour la version fiable, sans expérimenter.",
        consequence: "Le risque technique est écarté, mais Sara estime que l'équipe renonce trop vite à la qualité perçue.",
        impact: "L'avancement progresse ; la motivation et la cohésion reculent.",
        deltas: { trust: -4, cohesion: -3, clarity: 5, progress: 7 },
        next: 's4_amine_pressure'
      },
      {
        id: 's3_debate_b', letter: 'B', approach: 'dialogue',
        label: "Tester l'idée sur un périmètre réduit avec l'aide d'Amine.",
        short: "Tester l'idée sur un périmètre réduit",
        decision: "Vous avez testé l'idée sur un périmètre réduit, avec l'aide d'Amine.",
        consequence: "Le test est concluant sur une partie de l'interface. Amine apporte une correction précieuse et se sent utile.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement suit.",
        deltas: { trust: 6, cohesion: 7, clarity: 6, progress: 4 },
        next: 's4_amine_ideas'
      },
      {
        id: 's3_debate_c', letter: 'C', approach: 'direct',
        label: 'Organiser un vote rapide pour clore le débat.',
        short: 'Clore le débat par un vote rapide',
        decision: "Vous avez organisé un vote rapide pour clore le débat.",
        consequence: "La majorité se prononce, mais la minorité se sent pressée. Le doute technique n'est pas vraiment traité.",
        impact: "L'avancement progresse ; la clarté baisse légèrement.",
        deltas: { trust: 2, cohesion: 2, clarity: -2, progress: 5 },
        next: 's4_amine_absent'
      }
    ]
  },

  s3_silence: {
    id: 's3_silence', stage: 3, scene: "Lundi, 14 h — Le silence s'installe", title: 'Ce que le silence cache',
    arrival: "Le désaccord n'a pas été traité. L'équipe travaille, mais évite les sujets qui fâchent.",
    characters: ['amine', 'lina', 'youssef'],
    situation:
      "Amine reste silencieux. Lina tente de le faire parler, sans succès. Youssef, concentré sur ses tests, ne voit pas le problème. Pourtant, Amine a repéré une incohérence dans les données qui pourrait bloquer la livraison.",
    question: "Comment réagissez-vous face à ce silence ?",
    choices: [
      {
        id: 's3_silence_a', letter: 'A', approach: 'direct',
        label: "Demander à Amine de s'expliquer devant toute l'équipe.",
        short: "Demander à Amine de s'expliquer devant tous",
        decision: "Vous avez demandé à Amine de s'expliquer devant toute l'équipe.",
        consequence: "Amine bredouille quelques mots, puis se referme. L'information reste inaccessible.",
        impact: "La confiance et la cohésion baissent ; le projet avance à l'aveugle.",
        deltas: { trust: -8, cohesion: -6, clarity: -4, progress: 2 },
        next: 's4_amine_pressure'
      },
      {
        id: 's3_silence_b', letter: 'B', approach: 'dialogue',
        label: "Proposer un temps d'échange en petit comité, avec support écrit.",
        short: 'Proposer un échange en petit comité, avec support écrit',
        decision: "Vous avez proposé à Amine un temps d'échange en petit comité, avec un support écrit.",
        consequence: "Amine accepte et révèle l'incohérence. L'équipe peut corriger avant qu'elle ne bloque la livraison.",
        impact: "La confiance, la cohésion et la clarté remontent ; l'avancement progresse.",
        deltas: { trust: 8, cohesion: 7, clarity: 5, progress: 3 },
        next: 's4_amine_ideas'
      },
      {
        id: 's3_silence_c', letter: 'C', approach: 'eviter',
        label: 'Continuer sans insister : le projet est prioritaire.',
        short: 'Continuer sans insister',
        decision: "Vous avez continué sans insister, au nom du planning.",
        consequence: "Le sujet reste enfoui. Amine se retire un peu plus et l'équipe avance sans son information.",
        impact: "La clarté et la cohésion baissent ; l'avancement reste fragile.",
        deltas: { trust: -6, cohesion: -5, clarity: -4, progress: 3 },
        next: 's4_amine_absent'
      }
    ]
  },

  /* ---------------- ÉTAPE 4 ---------------- */
  s4_amine_absent: {
    id: 's4_amine_absent', stage: 4, scene: 'Mardi, 9 h — La réunion quotidienne', title: "Le membre qui ne s'exprime pas",
    arrival: "Mardi matin, Amine s'assoit au bout de la table. Il n'a toujours pas pris la parole.",
    characters: ['amine', 'lina', 'karim'],
    situation:
      "Amine participe peu. Pourtant, il a passé la veille à tester le parcours utilisateur et a probablement repéré des points que les autres n'ont pas vus. Karim propose de « ne pas perdre de temps » et de continuer sans lui.",
    question: "Comment encouragez-vous Amine à participer ?",
    choices: [
      {
        id: 's4_amine_absent_a', letter: 'A', approach: 'direct',
        label: 'Lui demander devant tout le monde pourquoi il ne parle jamais.',
        short: 'Lui demander devant tous pourquoi il ne parle jamais',
        decision: "Vous avez demandé à Amine, devant tout le monde, pourquoi il ne parlait jamais.",
        consequence: "Amine se justifie maladroitement. Le silence devient plus lourd encore.",
        impact: "La confiance et la cohésion baissent ; le projet n'avance pas.",
        deltas: { trust: -8, cohesion: -6, clarity: -4, progress: 1 },
        next: 's5_rumor'
      },
      {
        id: 's4_amine_absent_b', letter: 'B', approach: 'dialogue',
        label: "Lui proposer de s'exprimer oralement ou par écrit, avec du temps pour réfléchir.",
        short: "Proposer à Amine l'oral ou l'écrit, avec du temps",
        decision: "Vous avez proposé à Amine de s'exprimer oralement ou par écrit, avec du temps pour réfléchir.",
        consequence: "Le soir, Amine envoie une note précise : trois anomalies et une suggestion simple. L'équipe peut les traiter.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement suit.",
        deltas: { trust: 9, cohesion: 7, clarity: 6, progress: 3 },
        next: 's5_misunderstand'
      },
      {
        id: 's4_amine_absent_c', letter: 'C', approach: 'eviter',
        label: 'Continuer la réunion sans insister.',
        short: 'Continuer la réunion sans insister',
        decision: "Vous avez continué la réunion sans insister.",
        consequence: "Amine reste en retrait. Une partie de son travail n'est pas partagée et le planning repose sur des hypothèses incomplètes.",
        impact: "La clarté baisse et l'avancement devient fragile.",
        deltas: { trust: -5, cohesion: -5, clarity: -5, progress: 2 },
        next: 's5_rework'
      }
    ]
  },

  s4_amine_ideas: {
    id: 's4_amine_ideas', stage: 4, scene: 'Mardi, 9 h — Une idée inattendue', title: "L'idée venue d'ailleurs",
    arrival: "Amine a partagé une idée simple et pertinente. Elle bouscule le plan de travail.",
    characters: ['amine', 'sara', 'youssef'],
    situation:
      "La proposition d'Amine réduirait les clics sur le parcours principal, mais elle oblige à revoir un module déjà développé. Sara s'enthousiasme. Youssef demande des preuves et craint un nouveau retard.",
    question: "Comment intégrez-vous cette idée ?",
    choices: [
      {
        id: 's4_amine_ideas_a', letter: 'A', approach: 'direct',
        label: "Décider seul d'intégrer l'idée, pour ne pas perdre de temps.",
        short: "Décider seul d'intégrer l'idée",
        decision: "Vous avez décidé seul d'intégrer l'idée d'Amine.",
        consequence: "L'idée est lancée, mais l'équipe n'a pas anticipé la charge de travail. Youssef doit reprendre une partie de son plan.",
        impact: "L'avancement progresse à court terme ; la clarté et la cohésion se fragilisent.",
        deltas: { trust: -5, cohesion: -3, clarity: 3, progress: 7 },
        next: 's5_rework'
      },
      {
        id: 's4_amine_ideas_b', letter: 'B', approach: 'dialogue',
        label: "Faire évaluer l'idée par le groupe et l'intégrer si le gain est prouvé.",
        short: "Faire évaluer l'idée par le groupe",
        decision: "Vous avez fait évaluer l'idée par le groupe et l'avez intégrée après vérification.",
        consequence: "Le gain est confirmé sur un sous-parcours. Amine est reconnu pour sa contribution et l'équipe s'approprie la solution.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement suit.",
        deltas: { trust: 7, cohesion: 8, clarity: 6, progress: 5 },
        next: 's5_misunderstand'
      },
      {
        id: 's4_amine_ideas_c', letter: 'C', approach: 'direct',
        label: "Demander à Amine de défendre seul son idée devant l'équipe.",
        short: "Demander à Amine de défendre seul son idée",
        decision: "Vous avez demandé à Amine de défendre seul son idée devant l'équipe.",
        consequence: "Amine se crispe, mais parvient à présenter l'essentiel. L'idée est retenue à moitié, sans véritable appropriation.",
        impact: "La cohésion progresse un peu, mais la confiance reste fragile.",
        deltas: { trust: 3, cohesion: 4, clarity: 4, progress: 2 },
        next: 's5_rumor'
      }
    ]
  },

  s4_amine_pressure: {
    id: 's4_amine_pressure', stage: 4, scene: 'Mardi, 9 h — Sous pression', title: 'Amine sous pression',
    arrival: "La veille, Amine a été mis en difficulté devant le groupe. Ce matin, il évite les réunions.",
    characters: ['amine', 'lina', 'karim'],
    situation:
      "Amine a envoyé un message court : il préfère travailler seul aujourd'hui. Lina s'inquiète. Karim répond que « ce n'est pas le moment de gérer les sensibilités ». Une partie du travail d'Amine bloque pourtant l'intégration.",
    question: "Comment réagissez-vous ?",
    choices: [
      {
        id: 's4_amine_pressure_a', letter: 'A', approach: 'dialogue',
        label: 'Le rassurer en privé et lui redonner une mission claire.',
        short: 'Rassurer Amine en privé et lui confier une mission claire',
        decision: "Vous avez rassuré Amine en privé et lui avez redonné une mission claire.",
        consequence: "Amine revient le lendemain, plus serein. Il accepte de partager son avancement par écrit.",
        impact: "La confiance et la cohésion remontent ; la clarté progresse.",
        deltas: { trust: 7, cohesion: 6, clarity: 4, progress: 3 },
        next: 's5_misunderstand'
      },
      {
        id: 's4_amine_pressure_b', letter: 'B', approach: 'direct',
        label: 'Lui demander de présenter son travail à la réunion, pour le valoriser.',
        short: 'Lui demander de présenter son travail à la réunion',
        decision: "Vous avez demandé à Amine de présenter son travail à la réunion pour le valoriser.",
        consequence: "Amine accepte, mais reste tendu. Sa présentation est utile, sans être complète.",
        impact: "La clarté progresse ; la confiance reste fragile.",
        deltas: { trust: 2, cohesion: 3, clarity: 4, progress: 4 },
        next: 's5_rumor'
      },
      {
        id: 's4_amine_pressure_c', letter: 'C', approach: 'eviter',
        label: 'Passer à autre chose et laisser Amine revenir quand il veut.',
        short: 'Passer à autre chose en attendant Amine',
        decision: "Vous êtes passé à autre chose en laissant Amine revenir quand il le souhaiterait.",
        consequence: "Amine reste isolé. Les autres compensent, mais personne ne sait vraiment où en est son module.",
        impact: "La confiance, la cohésion et la clarté baissent.",
        deltas: { trust: -6, cohesion: -5, clarity: -4, progress: 2 },
        next: 's5_rework'
      }
    ]
  }
});
'use strict';

/* =====================================================================
   4 (suite). DONNÉES NARRATIVES — ÉTAPES 5 À 9
   ===================================================================== */
Object.assign(VARIANTS, {
  /* ---------------- ÉTAPE 5 ---------------- */
  s5_misunderstand: {
    id: 's5_misunderstand', stage: 5, scene: 'Mardi, 14 h — Le point technique', title: 'Le malentendu',
    arrival: "Mardi après-midi, un point technique révèle un écart entre la consigne donnée et ce que Karim a compris.",
    characters: ['karim', 'youssef', 'lina'],
    situation:
      "Vous aviez demandé de « sécuriser les accès avant la démo ». Karim a compris qu'il fallait ajouter un nouvel écran de connexion. Il a déjà commencé. Youssef s'en aperçoit et prévient que cela casse le parcours prévu.",
    question: "Comment réagissez-vous face à ce malentendu ?",
    choices: [
      {
        id: 's5_misunderstand_a', letter: 'A', approach: 'direct',
        label: "Reprocher à Karim de ne pas avoir compris.",
        short: "Reprocher à Karim de ne pas avoir compris",
        decision: "Vous avez reproché à Karim de ne pas avoir compris.",
        consequence: "Karim se braque : « Si la consigne avait été claire, j'aurais fait autrement. » Le reste de l'équipe évite de poser des questions.",
        impact: "La confiance et la clarté baissent ; le projet ralentit.",
        deltas: { trust: -8, cohesion: -6, clarity: -4, progress: 2 },
        next: 's6_doc_conflict'
      },
      {
        id: 's5_misunderstand_b', letter: 'B', approach: 'dialogue',
        label: "Reformuler la demande avec un objectif, une échéance et vérifier sa compréhension.",
        short: 'Reformuler avec objectif, échéance et vérification',
        decision: "Vous avez reformulé la demande avec un objectif, une échéance et une vérification de compréhension.",
        consequence: "Karim comprend l'écart et propose une solution rapide. La consigne devient un mini-protocole partagé.",
        impact: "La clarté progresse fortement ; la confiance et la cohésion remontent.",
        deltas: { trust: 7, cohesion: 6, clarity: 10, progress: 6 },
        next: 's6_change'
      },
      {
        id: 's5_misunderstand_c', letter: 'C', approach: 'eviter',
        label: "Envoyer la même consigne générale à toute l'équipe.",
        short: 'Renvoyer la même consigne générale à tous',
        decision: "Vous avez renvoyé la même consigne générale à toute l'équipe.",
        consequence: "Chacun l'interprète à sa manière. Les questions se multiplient et les versions divergent.",
        impact: "La clarté baisse et le bruit augmente ; l'avancement stagne.",
        deltas: { trust: -2, cohesion: -1, clarity: 2, progress: 3 },
        next: 's6_direct_need'
      }
    ]
  },

  s5_rework: {
    id: 's5_rework', stage: 5, scene: 'Mardi, 14 h — La reprise', title: "Le prix d'un malentendu",
    arrival: "Un malentendu a déjà coûté une demi-journée. Il faut maintenant décider comment repartir.",
    characters: ['youssef', 'karim', 'sara'],
    situation:
      "Un module a été développé sur une mauvaise interprétation de la demande. Karim propose de « rattraper au plus vite ». Youssef veut comprendre la cause. Sara craint que la correction ne casse l'expérience utilisateur.",
    question: "Comment gérez-vous cette reprise ?",
    choices: [
      {
        id: 's5_rework_a', letter: 'A', approach: 'direct',
        label: 'Imposer des heures supplémentaires pour rattraper le retard.',
        short: 'Imposer des heures supplémentaires',
        decision: "Vous avez imposé des heures supplémentaires pour rattraper le retard.",
        consequence: "Le module est corrigé plus vite, mais la fatigue et la frustration augmentent. Karim accepte, Youssef se tait.",
        impact: "L'avancement progresse fortement ; la confiance et la cohésion baissent.",
        deltas: { trust: -7, cohesion: -4, clarity: 3, progress: 10 },
        next: 's6_direct_need'
      },
      {
        id: 's5_rework_b', letter: 'B', approach: 'dialogue',
        label: 'Analyser la cause, puis mettre en place une checklist de validation.',
        short: 'Analyser la cause et créer une checklist',
        decision: "Vous avez analysé la cause du malentendu et mis en place une checklist de validation.",
        consequence: "L'équipe identifie un vocabulaire ambigu et le corrige. La reprise prend un peu plus de temps, mais évite d'autres erreurs.",
        impact: "La clarté et la cohésion progressent ; l'avancement suit.",
        deltas: { trust: 6, cohesion: 5, clarity: 9, progress: 6 },
        next: 's6_change'
      },
      {
        id: 's5_rework_c', letter: 'C', approach: 'eviter',
        label: 'Ignorer le problème et corriger plus tard si nécessaire.',
        short: 'Ignorer le problème et corriger plus tard',
        decision: "Vous avez ignoré le problème pour ne pas ralentir.",
        consequence: "La correction est repoussée. Une partie de l'équipe travaille sur une base instable.",
        impact: "La clarté et la confiance baissent ; l'avancement recule.",
        deltas: { trust: -4, cohesion: -4, clarity: -6, progress: -2 },
        next: 's6_doc_conflict'
      }
    ]
  },

  s5_rumor: {
    id: 's5_rumor', stage: 5, scene: 'Mardi, 15 h — Les couloirs', title: 'La rumeur',
    arrival: "Une information incomplète circule. Chacun croit savoir ce que l'autre a compris.",
    characters: ['lina', 'karim', 'youssef'],
    situation:
      "Lina entend que la démo serait reportée. Karim, lui, pense qu'il faut livrer une version réduite. Youssef a reçu un message contradictoire. Personne n'a la même version des faits.",
    question: "Comment rétablissez-vous une information fiable ?",
    choices: [
      {
        id: 's5_rumor_a', letter: 'A', approach: 'dialogue',
        label: "Organiser une clarification formelle avec toute l'équipe.",
        short: 'Organiser une clarification formelle',
        decision: "Vous avez organisé une clarification formelle avec toute l'équipe.",
        consequence: "Les faits sont remis à plat. Chacun repart avec la même version et des responsabilités explicites.",
        impact: "La clarté progresse fortement ; la confiance et la cohésion remontent.",
        deltas: { trust: 5, cohesion: 5, clarity: 9, progress: 4 },
        next: 's6_change'
      },
      {
        id: 's5_rumor_b', letter: 'B', approach: 'dialogue',
        label: 'Parler individuellement à Karim pour comprendre sa version.',
        short: 'Parler individuellement à Karim',
        decision: "Vous avez parlé individuellement à Karim pour comprendre sa version.",
        consequence: "Karim se sent écouté et corrige sa trajectoire. Mais les autres restent dans le flou.",
        impact: "La confiance progresse ; la clarté ne remonte que partiellement.",
        deltas: { trust: 6, cohesion: 4, clarity: 6, progress: 4 },
        next: 's6_direct_need'
      },
      {
        id: 's5_rumor_c', letter: 'C', approach: 'eviter',
        label: "Laisser le réseau informel diffuser l'information.",
        short: 'Laisser le réseau informel diffuser',
        decision: "Vous avez laissé le réseau informel diffuser l'information.",
        consequence: "La rumeur se transforme en plusieurs versions. Les décisions se prennent sur des bases différentes.",
        impact: "La clarté s'effondre ; la cohésion et l'avancement se fragilisent.",
        deltas: { trust: -3, cohesion: -2, clarity: -7, progress: 1 },
        next: 's6_doc_conflict'
      }
    ]
  },

  /* ---------------- ÉTAPE 6 ---------------- */
  s6_change: {
    id: 's6_change', stage: 6, scene: 'Mercredi, 9 h — La modification', title: 'Le choix du canal',
    arrival: "Mercredi matin, une modification importante doit être communiquée à toute l'équipe.",
    characters: ['youssef', 'lina', 'karim'],
    situation:
      "Le périmètre de la démo change : une fonctionnalité doit être simplifiée. Youssef veut un document précis. Lina préfère un échange direct pour répondre aux questions. Karim veut une information courte et actionnable.",
    question: "Quel canal choisissez-vous pour communiquer ce changement ?",
    choices: [
      {
        id: 's6_change_a', letter: 'A', approach: 'direct',
        label: 'Envoyer uniquement un document technique détaillé.',
        short: 'Envoyer uniquement un document technique détaillé',
        decision: "Vous avez envoyé uniquement un document technique détaillé.",
        consequence: "Youssef le lit attentivement. Karim ne l'ouvre qu'à moitié et Lina craint de mal interpréter. Les questions arrivent trop tard.",
        impact: "La clarté progresse pour certains, mais la compréhension globale reste partielle.",
        deltas: { trust: -2, cohesion: -1, clarity: 4, progress: 5 },
        next: 's7_withdraw'
      },
      {
        id: 's6_change_b', letter: 'B', approach: 'dialogue',
        label: 'Organiser une courte réunion, puis fournir un document récapitulatif.',
        short: 'Courte réunion puis document récapitulatif',
        decision: "Vous avez organisé une courte réunion, puis fourni un document récapitulatif.",
        consequence: "Les questions sont traitées en direct et chacun repart avec la même référence écrite. Le changement est compris.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement suit.",
        deltas: { trust: 7, cohesion: 6, clarity: 9, progress: 5 },
        next: 's7_openness'
      },
      {
        id: 's6_change_c', letter: 'C', approach: 'eviter',
        label: 'Communiquer oralement à quelques membres et leur demander de transmettre.',
        short: 'Communiquer oralement à quelques membres',
        decision: "Vous avez communiqué oralement à quelques membres en leur demandant de transmettre.",
        consequence: "L'information se déforme en circulant. Une partie de l'équipe découvre le changement en cours de route.",
        impact: "La clarté baisse fortement ; le bruit augmente.",
        deltas: { trust: 2, cohesion: 1, clarity: -8, progress: 6 },
        next: 's7_critique'
      }
    ]
  },

  s6_doc_conflict: {
    id: 's6_doc_conflict', stage: 6, scene: 'Mercredi, 9 h — Trois versions du projet', title: 'Le document de trop',
    arrival: "Trois documents circulent, avec trois versions différentes du même changement.",
    characters: ['youssef', 'sara', 'karim'],
    situation:
      "Youssef a mis à jour son cahier des charges. Sara a annoté une maquette. Karim travaille sur un message vocal. Personne ne sait quelle source fait foi.",
    question: "Comment rétablissez-vous une source unique ?",
    choices: [
      {
        id: 's6_doc_conflict_a', letter: 'A', approach: 'direct',
        label: 'Imposer votre document comme seule référence.',
        short: 'Imposer votre document comme seule référence',
        decision: "Vous avez imposé votre document comme seule référence.",
        consequence: "La confusion baisse, mais l'équipe perd le sentiment d'être associée aux décisions.",
        impact: "La clarté progresse ; la confiance et la cohésion baissent.",
        deltas: { trust: -4, cohesion: -3, clarity: 7, progress: 7 },
        next: 's7_critique'
      },
      {
        id: 's6_doc_conflict_b', letter: 'B', approach: 'dialogue',
        label: 'Co-construire une source unique avec les trois membres.',
        short: 'Co-construire une source unique',
        decision: "Vous avez co-construit une source unique avec Youssef, Sara et Karim.",
        consequence: "Les contradictions sont résolues et le document devient une référence partagée. Cela prend du temps, mais évite de nouveaux détours.",
        impact: "La confiance, la cohésion et la clarté progressent.",
        deltas: { trust: 8, cohesion: 7, clarity: 10, progress: 5 },
        next: 's7_openness'
      },
      {
        id: 's6_doc_conflict_c', letter: 'C', approach: 'eviter',
        label: 'Laisser chaque équipe conserver ses documents locaux.',
        short: 'Laisser chaque équipe ses documents locaux',
        decision: "Vous avez laissé chaque équipe conserver ses documents locaux.",
        consequence: "Les versions divergent encore. Une réunion de synchronisation tourne au décryptage.",
        impact: "La clarté s'effondre ; la cohésion et l'avancement reculent.",
        deltas: { trust: -5, cohesion: -4, clarity: -10, progress: 1 },
        next: 's7_withdraw'
      }
    ]
  },

  s6_direct_need: {
    id: 's6_direct_need', stage: 6, scene: "Mercredi, 9 h — Le besoin d'échange", title: "Trop d'écrit, pas assez de dialogue",
    arrival: "L'équipe se sent noyée sous les messages. Elle réclame des échanges plus directs.",
    characters: ['lina', 'karim', 'youssef'],
    situation:
      "Lina propose une réunion debout de quinze minutes. Karim veut un message vocal. Youssef insiste pour garder une trace écrite. Le changement doit être compris avant midi.",
    question: "Quel format adoptez-vous ?",
    choices: [
      {
        id: 's6_direct_need_a', letter: 'A', approach: 'direct',
        label: 'Imposer un processus écrit strict.',
        short: 'Imposer un processus écrit strict',
        decision: "Vous avez imposé un processus écrit strict.",
        consequence: "La trace existe, mais l'équipe met du temps à s'y conformer et les questions restent sans réponse immédiate.",
        impact: "La clarté progresse ; la cohésion et l'avancement ralentissent.",
        deltas: { trust: -5, cohesion: -4, clarity: 5, progress: 6 },
        next: 's7_critique'
      },
      {
        id: 's6_direct_need_b', letter: 'B', approach: 'dialogue',
        label: 'Combiner un point court et un document partagé.',
        short: 'Combiner un point court et un document partagé',
        decision: "Vous avez combiné un point court et un document partagé.",
        consequence: "Le point debout clarifie l'essentiel ; le document sert de référence. L'équipe gagne en réactivité.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement suit.",
        deltas: { trust: 7, cohesion: 7, clarity: 8, progress: 5 },
        next: 's7_openness'
      },
      {
        id: 's6_direct_need_c', letter: 'C', approach: 'eviter',
        label: "Tout dire à l'oral, sans trace écrite.",
        short: "Tout dire à l'oral, sans trace écrite",
        decision: "Vous avez tout dit à l'oral, sans trace écrite.",
        consequence: "L'information circule vite, puis se perd. Deux membres appliquent des consignes différentes.",
        impact: "La clarté baisse ; l'avancement devient fragile.",
        deltas: { trust: 2, cohesion: 2, clarity: -7, progress: 4 },
        next: 's7_withdraw'
      }
    ]
  },

  /* ---------------- ÉTAPE 7 ---------------- */
  s7_critique: {
    id: 's7_critique', stage: 7, scene: 'Mercredi, 14 h — La critique', title: 'La critique mal reçue',
    arrival: "Mercredi après-midi, Youssef critique une proposition de Sara devant toute l'équipe.",
    characters: ['youssef', 'sara', 'lina'],
    situation:
      "Youssef juge la proposition de Sara « irréaliste et non testée ». Sara se sent personnellement attaquée. Elle se tait et cesse de participer à la discussion. Lina tente de détendre l'atmosphère.",
    question: "Comment intervenez-vous ?",
    choices: [
      {
        id: 's7_critique_a', letter: 'A', approach: 'direct',
        label: 'Demander à Sara de ne pas prendre les remarques personnellement.',
        short: 'Dire à Sara de ne pas prendre les remarques personnellement',
        decision: "Vous avez demandé à Sara de ne pas prendre les remarques personnellement.",
        consequence: "Sara acquiesce froidement, puis se retire de l'échange. Le problème de fond n'est pas traité.",
        impact: "La confiance et la cohésion baissent ; la clarté recule.",
        deltas: { trust: -7, cohesion: -5, clarity: -3, progress: 2 },
        next: 's8_fatigue'
      },
      {
        id: 's7_critique_b', letter: 'B', approach: 'dialogue',
        label: 'Reformuler la critique sur les faits et permettre à Sara de répondre.',
        short: 'Reformuler la critique sur les faits et laisser Sara répondre',
        decision: "Vous avez reformulé la critique sur les faits et donné à Sara un droit de réponse.",
        consequence: "Youssef précise ses inquiétudes sans attaquer. Sara explique ses contraintes et propose un test. Le désaccord devient constructif.",
        impact: "La confiance, la cohésion et la clarté progressent.",
        deltas: { trust: 8, cohesion: 7, clarity: 6, progress: 4 },
        next: 's8_deadline'
      },
      {
        id: 's7_critique_c', letter: 'C', approach: 'eviter',
        label: 'Éviter désormais les critiques pendant les réunions.',
        short: 'Éviter désormais les critiques en réunion',
        decision: "Vous avez décidé d'éviter les critiques pendant les réunions.",
        consequence: "Le climat semble plus calme, mais les problèmes ne sont plus nommés. Les non-dits s'accumulent.",
        impact: "La clarté baisse et la cohésion se fragilise.",
        deltas: { trust: -3, cohesion: -4, clarity: -7, progress: -2 },
        next: 's8_scope'
      }
    ]
  },

  s7_withdraw: {
    id: 's7_withdraw', stage: 7, scene: 'Mercredi, 14 h — Le retrait', title: 'Sara ne participe plus',
    arrival: "Sara a quitté la discussion. Son écran reste ouvert, mais elle ne répond plus aux sollicitations.",
    characters: ['sara', 'youssef', 'lina'],
    situation:
      "Sara estime que ses idées sont systématiquement rejetées. Youssef pense qu'elle manque de rigueur. Lina craint que l'équipe perde sa créativité juste avant la livraison.",
    question: "Comment réagissez-vous ?",
    choices: [
      {
        id: 's7_withdraw_a', letter: 'A', approach: 'direct',
        label: "Recadrer Sara devant l'équipe pour clarifier les rôles.",
        short: "Recadrer Sara devant l'équipe",
        decision: "Vous avez recadré Sara devant l'équipe pour clarifier les rôles.",
        consequence: "Sara se sent humiliée. Elle exécute le minimum, sans apporter d'idées nouvelles.",
        impact: "La confiance et la cohésion chutent ; l'avancement ne progresse presque pas.",
        deltas: { trust: -8, cohesion: -6, clarity: -4, progress: 1 },
        next: 's8_fatigue'
      },
      {
        id: 's7_withdraw_b', letter: 'B', approach: 'dialogue',
        label: "Proposer une médiation avec Youssef et fixer des règles d'échange.",
        short: 'Proposer une médiation et des règles d’échange',
        decision: "Vous avez proposé une médiation avec Youssef et fixé des règles d'échange.",
        consequence: "Chacun exprime son ressenti et ses besoins. Sara accepte de revenir si ses propositions sont testées, Youssef accepte de les examiner.",
        impact: "La confiance et la cohésion remontent nettement ; la clarté progresse.",
        deltas: { trust: 9, cohesion: 8, clarity: 6, progress: 3 },
        next: 's8_deadline'
      },
      {
        id: 's7_withdraw_c', letter: 'C', approach: 'eviter',
        label: "Laisser du temps et espérer que la situation se règle d'elle-même.",
        short: 'Laisser du temps, espérer que cela se règle',
        decision: "Vous avez laissé du temps, en espérant que la situation se règle d'elle-même.",
        consequence: "Sara reste en retrait. L'équipe s'organise sans elle, mais perd une partie de sa capacité d'innovation.",
        impact: "La cohésion et la clarté baissent ; l'avancement stagne.",
        deltas: { trust: -4, cohesion: -4, clarity: -5, progress: 0 },
        next: 's8_scope'
      }
    ]
  },

  s7_openness: {
    id: 's7_openness', stage: 7, scene: 'Mercredi, 14 h — Un climat plus ouvert', title: 'Faire du feedback une habitude',
    arrival: "Depuis la clarification, l'équipe ose davantage dire ce qui ne va pas. Il faut maintenant structurer cette ouverture.",
    characters: ['lina', 'youssef', 'sara'],
    situation:
      "Lina propose un tour de feedback rapide. Youssef craint que cela prenne trop de temps. Sara veut que les critiques soient utiles, pas seulement polies. Karim demande un format court.",
    question: "Quelle place donnez-vous au feedback ?",
    choices: [
      {
        id: 's7_openness_a', letter: 'A', approach: 'dialogue',
        label: 'Formaliser un rituel de feedback écrit avant chaque livraison.',
        short: 'Formaliser un feedback écrit avant chaque livraison',
        decision: "Vous avez formalisé un rituel de feedback écrit avant chaque livraison.",
        consequence: "Le rituel est clair et utile, mais l'équipe le trouve un peu lourd à ce stade du projet.",
        impact: "La clarté et la cohésion progressent ; l'avancement ralentit légèrement.",
        deltas: { trust: 6, cohesion: 6, clarity: 6, progress: 2 },
        next: 's8_deadline'
      },
      {
        id: 's7_openness_b', letter: 'B', approach: 'dialogue',
        label: 'Instaurer un tour de feedback de cinq minutes en fin de journée.',
        short: 'Instaurer un feedback de cinq minutes par jour',
        decision: "Vous avez instauré un tour de feedback de cinq minutes en fin de journée.",
        consequence: "Le format est court, concret et respectueux. Chacun repart avec une action claire.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement suit.",
        deltas: { trust: 7, cohesion: 7, clarity: 5, progress: 3 },
        next: 's8_deadline'
      },
      {
        id: 's7_openness_c', letter: 'C', approach: 'eviter',
        label: 'Supprimer le feedback pour gagner du temps.',
        short: 'Supprimer le feedback pour gagner du temps',
        decision: "Vous avez supprimé le feedback pour gagner du temps.",
        consequence: "L'équipe avance plus vite, mais les désaccords ne sont plus traités. Les tensions reviennent par la bande.",
        impact: "L'avancement progresse ; la confiance et la clarté baissent.",
        deltas: { trust: -4, cohesion: -3, clarity: -4, progress: 4 },
        next: 's8_scope'
      }
    ]
  },

  /* ---------------- ÉTAPE 8 ---------------- */
  s8_deadline: {
    id: 's8_deadline', stage: 8, scene: 'Jeudi, 16 h — J-2', title: 'La décision urgente',
    arrival: "Jeudi, il reste deux jours. Une fonctionnalité innovante est prête à être ajoutée, mais elle menace la stabilité.",
    characters: ['sara', 'youssef', 'karim'],
    situation:
      "Sara veut ajouter la fonctionnalité : elle peut faire la différence lors de la présentation. Youssef prévient qu'elle n'a pas été testée. Karim veut décider maintenant. L'équipe est fatiguée et les avis se durcissent.",
    question: "Comment prenez-vous la décision ?",
    choices: [
      {
        id: 's8_deadline_a', letter: 'A', approach: 'direct',
        label: "Décider seul de stabiliser l'existant.",
        short: "Décider seul de stabiliser l'existant",
        decision: "Vous avez décidé seul de stabiliser l'existant.",
        consequence: "La décision est rapide et rassurante pour Youssef. Sara est déçue, Karim accepte, mais l'équipe se sent mise devant le fait accompli.",
        impact: "L'avancement progresse fortement ; la confiance et la cohésion baissent.",
        deltas: { trust: -6, cohesion: -4, clarity: 4, progress: 12 },
        next: 's9_drift'
      },
      {
        id: 's8_deadline_b', letter: 'B', approach: 'dialogue',
        label: "Écouter rapidement les avis, évaluer les risques et décider dans un délai fixé.",
        short: 'Écouter, évaluer les risques et décider dans un délai fixé',
        decision: "Vous avez écouté les avis, évalué les risques et décidé dans un délai fixé.",
        consequence: "Le groupe choisit une version limitée de la fonctionnalité, avec un plan de repli. La décision est comprise et acceptée.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement progresse bien.",
        deltas: { trust: 8, cohesion: 7, clarity: 7, progress: 8 },
        next: 's9_final_push'
      },
      {
        id: 's8_deadline_c', letter: 'C', approach: 'eviter',
        label: "Organiser un débat sans limite jusqu'à obtenir un accord total.",
        short: "Débat sans limite jusqu'à l'accord total",
        decision: "Vous avez organisé un débat sans limite jusqu'à obtenir un accord total.",
        consequence: "Le débat s'éternise. Personne ne veut céder et la fatigue augmente. La décision est repoussée à la nuit.",
        impact: "La cohésion se fragilise et l'avancement recule.",
        deltas: { trust: 2, cohesion: 3, clarity: -2, progress: -6 },
        next: 's9_repair'
      }
    ]
  },

  s8_scope: {
    id: 's8_scope', stage: 8, scene: 'Jeudi, 16 h — Le périmètre déborde', title: 'Tout garder ou choisir',
    arrival: "Le périmètre a encore grossi. Chaque membre défend sa partie, mais le temps manque.",
    characters: ['sara', 'youssef', 'karim'],
    situation:
      "Sara veut conserver l'animation d'accueil. Youssef veut sécuriser les tests. Karim veut livrer une version simple mais complète. Lina craint que la démo perde son impact.",
    question: "Comment arbitrez-vous le périmètre ?",
    choices: [
      {
        id: 's8_scope_a', letter: 'A', approach: 'direct',
        label: 'Couper seul dans le périmètre pour sécuriser la livraison.',
        short: 'Couper seul dans le périmètre',
        decision: "Vous avez coupé seul dans le périmètre pour sécuriser la livraison.",
        consequence: "La décision clarifie le travail, mais Sara et Lina découvrent des coupes qu'elles n'ont pas validées.",
        impact: "L'avancement progresse ; la confiance et la cohésion baissent.",
        deltas: { trust: -4, cohesion: -3, clarity: 5, progress: 10 },
        next: 's9_drift'
      },
      {
        id: 's8_scope_b', letter: 'B', approach: 'dialogue',
        label: "Faire un tri collectif selon l'impact, le risque et le temps.",
        short: 'Tri collectif selon impact, risque et temps',
        decision: "Vous avez fait un tri collectif selon l'impact, le risque et le temps.",
        consequence: "L'équipe accepte de sacrifier deux détails pour protéger l'essentiel. Chacun comprend pourquoi.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement progresse bien.",
        deltas: { trust: 7, cohesion: 7, clarity: 7, progress: 7 },
        next: 's9_final_push'
      },
      {
        id: 's8_scope_c', letter: 'C', approach: 'eviter',
        label: "Tout conserver et demander à chacun d'accélérer.",
        short: "Tout conserver et accélérer",
        decision: "Vous avez tout conservé en demandant à chacun d'accélérer.",
        consequence: "La charge augmente. Les raccourcis se multiplient et les tests sont sacrifiés.",
        impact: "L'avancement recule et la clarté se dégrade.",
        deltas: { trust: -2, cohesion: -1, clarity: -4, progress: -4 },
        next: 's9_repair'
      }
    ]
  },

  s8_fatigue: {
    id: 's8_fatigue', stage: 8, scene: 'Jeudi, 16 h — La fatigue', title: "Tenir jusqu'à vendredi",
    arrival: "La fatigue est visible. Les échanges deviennent plus courts, parfois plus secs.",
    characters: ['karim', 'lina', 'youssef'],
    situation:
      "Karim propose de travailler tard. Lina craint que l'équipe craque. Youssef fait des erreurs inhabituelles. Une réunion de coordination est prévue, mais personne n'a vraiment l'énergie de la préparer.",
    question: "Comment terminez-vous la journée ?",
    choices: [
      {
        id: 's8_fatigue_a', letter: 'A', approach: 'direct',
        label: 'Maintenir la pression et demander des heures supplémentaires.',
        short: 'Maintenir la pression et demander des heures en plus',
        decision: "Vous avez maintenu la pression et demandé des heures supplémentaires.",
        consequence: "Le travail avance, mais les erreurs augmentent et les échanges se tendent. Lina et Youssef évitent Karim.",
        impact: "L'avancement progresse fortement ; la confiance et la cohésion baissent.",
        deltas: { trust: -8, cohesion: -5, clarity: 2, progress: 9 },
        next: 's9_drift'
      },
      {
        id: 's8_fatigue_b', letter: 'B', approach: 'dialogue',
        label: 'Réorganiser les tâches et instaurer des pauses courtes.',
        short: 'Réorganiser les tâches et instaurer des pauses',
        decision: "Vous avez réorganisé les tâches et instauré des pauses courtes.",
        consequence: "La charge est mieux répartie. L'équipe reprend son souffle et travaille plus efficacement.",
        impact: "La confiance, la cohésion et l'avancement progressent.",
        deltas: { trust: 7, cohesion: 6, clarity: 4, progress: 6 },
        next: 's9_final_push'
      },
      {
        id: 's8_fatigue_c', letter: 'C', approach: 'eviter',
        label: "Annuler les rituels et laisser chacun s'organiser.",
        short: "Annuler les rituels et laisser chacun s'organiser",
        decision: "Vous avez annulé les rituels et laissé chacun s'organiser.",
        consequence: "Chacun avance de son côté. Les dépendances ne sont plus coordonnées et une tâche critique est oubliée.",
        impact: "La clarté et la cohésion baissent ; l'avancement stagne.",
        deltas: { trust: -5, cohesion: -5, clarity: -6, progress: 1 },
        next: 's9_repair'
      }
    ]
  },

  /* ---------------- ÉTAPE 9 ---------------- */
  s9_final_push: {
    id: 's9_final_push', stage: 9, scene: 'Vendredi, 8 h — Le dernier jour', title: 'Le bilan final',
    arrival: "Vendredi matin. La livraison approche. L'équipe doit choisir comment terminer et éviter de reproduire les mêmes erreurs.",
    characters: ['youssef', 'sara', 'amine', 'lina', 'karim'],
    situation:
      "Le projet est presque prêt. L'équipe est encore sous tension, mais elle a appris à mieux se parler. Il reste une matinée pour finaliser, vérifier et préparer la présentation.",
    question: "Quelle organisation choisissez-vous pour terminer ?",
    choices: [
      {
        id: 's9_final_push_a', letter: 'A', approach: 'direct',
        label: "Conserver le fonctionnement actuel et intervenir uniquement en cas de problème.",
        short: "Fonctionnement actuel, intervenir en cas de problème",
        decision: "Vous avez conservé le fonctionnement actuel, avec une intervention uniquement en cas de problème.",
        consequence: "La matinée se déroule sans incident majeur, mais deux détails ne sont vérifiés qu'à la dernière minute.",
        impact: "L'avancement progresse ; la clarté et la cohésion stagnent.",
        deltas: { trust: -3, cohesion: -2, clarity: -3, progress: 5 },
        next: null
      },
      {
        id: 's9_final_push_b', letter: 'B', approach: 'dialogue',
        label: "Clarifier les responsabilités, organiser des points réguliers et encourager les retours.",
        short: 'Clarifier les rôles, faire des points et encourager les retours',
        decision: "Vous avez clarifié les responsabilités, organisé des points réguliers et encouragé les retours.",
        consequence: "Chacun sait quoi faire et à qui parler. Les derniers ajustements sont traités sans crise.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement suit.",
        deltas: { trust: 9, cohesion: 8, clarity: 8, progress: 6 },
        next: null
      },
      {
        id: 's9_final_push_c', letter: 'C', approach: 'direct',
        label: 'Centraliser toutes les communications auprès du chef de projet.',
        short: 'Centraliser toutes les communications',
        decision: "Vous avez centralisé toutes les communications auprès du chef de projet.",
        consequence: "Les décisions sont rapides, mais l'équipe attend votre validation pour chaque détail. La fluidité diminue.",
        impact: "L'avancement progresse ; la confiance et la cohésion baissent.",
        deltas: { trust: -6, cohesion: -5, clarity: 4, progress: 4 },
        next: null
      }
    ]
  },

  s9_repair: {
    id: 's9_repair', stage: 9, scene: 'Vendredi, 8 h — Réparer avant de livrer', title: 'Réparer avant de livrer',
    arrival: "Vendredi matin. Le projet est en retard et le climat s'est dégradé. Il faut choisir entre forcer la livraison et réparer l'équipe.",
    characters: ['sara', 'youssef', 'amine', 'lina'],
    situation:
      "Les tensions sont visibles. Sara et Youssef se parlent à peine. Amine reste en retrait. Lina tente de maintenir le lien. La livraison est dans quelques heures.",
    question: "Comment terminez-vous le projet ?",
    choices: [
      {
        id: 's9_repair_a', letter: 'A', approach: 'dialogue',
        label: "Reconnaître les tensions et maintenir le cap sur la livraison.",
        short: 'Reconnaître les tensions et maintenir le cap',
        decision: "Vous avez reconnu les tensions et maintenu le cap sur la livraison.",
        consequence: "L'équipe apprécie l'honnêteté, mais le temps manque pour traiter le fond. La livraison se fait dans un climat fragile.",
        impact: "La confiance remonte un peu ; la cohésion reste fragile.",
        deltas: { trust: 4, cohesion: 4, clarity: 3, progress: 4 },
        next: null
      },
      {
        id: 's9_repair_b', letter: 'B', approach: 'dialogue',
        label: "Prendre le temps d'une rétrospective rapide et fixer des règles pour la suite.",
        short: 'Rétrospective rapide et règles pour la suite',
        decision: "Vous avez pris le temps d'une rétrospective rapide et fixé des règles pour la suite.",
        consequence: "Chacun exprime ce qui l'a blessé et ce qu'il attend. L'équipe se remobilise autour d'un fonctionnement plus clair.",
        impact: "La confiance, la cohésion et la clarté progressent ; l'avancement suit.",
        deltas: { trust: 9, cohesion: 8, clarity: 7, progress: 5 },
        next: null
      },
      {
        id: 's9_repair_c', letter: 'C', approach: 'eviter',
        label: "Se concentrer uniquement sur la livraison et reporter les problèmes relationnels.",
        short: 'Livrer, reporter les problèmes relationnels',
        decision: "Vous vous êtes concentré uniquement sur la livraison en reportant les problèmes relationnels.",
        consequence: "La livraison avance, mais les tensions restent intactes. Certains membres se promettent de ne plus travailler ensemble.",
        impact: "L'avancement progresse ; la confiance et la cohésion chutent.",
        deltas: { trust: -6, cohesion: -5, clarity: -2, progress: 6 },
        next: null
      }
    ]
  },

  s9_drift: {
    id: 's9_drift', stage: 9, scene: 'Vendredi, 8 h — Le dernier virage', title: 'Le dernier virage',
    arrival: "Vendredi matin. L'équipe a perdu le fil. Chacun travaille dans son coin et les décisions se prennent sans consultation.",
    characters: ['karim', 'youssef', 'sara', 'lina'],
    situation:
      "Karim veut livrer coûte que coûte. Youssef refuse de valider ce qui n'est pas testé. Sara n'a plus envie de proposer. Lina essaie de recoller les morceaux. La démo est dans quelques heures.",
    question: "Comment reprenez-vous la situation ?",
    choices: [
      {
        id: 's9_drift_a', letter: 'A', approach: 'direct',
        label: "Réaffirmer votre autorité et imposer un plan final.",
        short: 'Réaffirmer votre autorité et imposer un plan final',
        decision: "Vous avez réaffirmé votre autorité et imposé un plan final.",
        consequence: "Le plan est clair et rapide, mais l'équipe obéit sans adhérer. Plusieurs membres se désengagent.",
        impact: "L'avancement progresse ; la confiance et la cohésion baissent.",
        deltas: { trust: -7, cohesion: -5, clarity: 4, progress: 7 },
        next: null
      },
      {
        id: 's9_drift_b', letter: 'B', approach: 'dialogue',
        label: "Co-construire un plan de reprise avec des rôles explicites.",
        short: 'Co-construire un plan de reprise avec des rôles explicites',
        decision: "Vous avez co-construit un plan de reprise avec des rôles explicites.",
        consequence: "Chacun reprend une responsabilité précise. Le climat reste tendu, mais l'équipe retrouve un cap commun.",
        impact: "La confiance, la cohésion et la clarté remontent ; l'avancement progresse.",
        deltas: { trust: 9, cohesion: 8, clarity: 7, progress: 5 },
        next: null
      },
      {
        id: 's9_drift_c', letter: 'C', approach: 'eviter',
        label: "Laisser les leaders informels gérer la dernière ligne droite.",
        short: 'Laisser les leaders informels gérer la fin',
        decision: "Vous avez laissé les leaders informels gérer la dernière ligne droite.",
        consequence: "Karim et Lina prennent le relais, mais les informations se perdent. Une partie de l'équipe découvre le plan au dernier moment.",
        impact: "La clarté baisse ; l'avancement reste fragile.",
        deltas: { trust: -3, cohesion: -2, clarity: -7, progress: 2 },
        next: null
      }
    ]
  }
});
'use strict';

/* =====================================================================
   5. LOGIQUE PURE : indicateurs, fins, climats, lecture du parcours
   ===================================================================== */
const INDICATOR_KEYS = CONFIG.indicators.map((indicator) => indicator.key);
const ZERO_DELTAS = { trust: 0, cohesion: 0, clarity: 0, progress: 0 };

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function createInitialIndicators() {
  return { ...CONFIG.initialState };
}

function sumDeltas(deltas) {
  return INDICATOR_KEYS.reduce((total, key) => total + (deltas[key] || 0), 0);
}

function applyDeltas(current, deltas) {
  const next = {};
  INDICATOR_KEYS.forEach((key) => {
    const variation = Number(deltas[key]) || 0;
    next[key] = clamp(current[key] + variation, 0, 100);
  });
  return next;
}

function getClimate(indicators) {
  const low = Math.min(indicators.trust, indicators.cohesion);
  if (low < 35) {
    return {
      level: 'critical', label: 'Climat critique',
      text: "L'équipe ne se sent plus en sécurité pour parler vrai. Chaque décision coûte davantage."
    };
  }
  if (low < 50) {
    return {
      level: 'tense', label: 'Climat tendu',
      text: "Les membres restent polis, mais la confiance s'effrite. Les non-dits pèsent sur les échanges."
    };
  }
  if (indicators.trust >= 75 && indicators.cohesion >= 75) {
    return {
      level: 'strong', label: 'Équipe soudée',
      text: "L'équipe se sent écoutée et solidaire. Les désaccords peuvent être exprimés sans crainte."
    };
  }
  return {
    level: 'stable', label: 'Climat stable',
    text: "L'équipe avance, avec des appuis encore fragiles. Chaque décision peut faire pencher la balance."
  };
}

function computeEndingId(indicators) {
  const t = indicators.trust;
  const c = indicators.cohesion;
  const cl = indicators.clarity;
  const p = indicators.progress;
  const thresholds = CONFIG.endings.thresholds;
  const average = (t + c + cl + p) / 4;
  const values = [t, c, cl, p];
  const lowCount = values.filter((value) => value < thresholds.difficulty.lowValue).length;

  const d = thresholds.difficulty;
  if (
    average < d.average ||
    lowCount >= d.lowCount ||
    t < d.criticalTrust ||
    c < d.criticalCohesion
  ) {
    return 'difficulty';
  }

  const col = thresholds.collaborative;
  if (t >= col.trust && c >= col.cohesion && cl >= col.clarity && p >= col.progress) {
    return 'collaborative';
  }

  // Projet livré (avancement suffisant) mais équipe pas encore pleinement collaborative.
  if (p >= thresholds.tension.progress) {
    return 'tension';
  }

  const fra = thresholds.fragile;
  if (t >= fra.trust && c >= fra.cohesion && cl >= fra.clarity) {
    return 'fragile';
  }

  return 'difficulty';
}

function getDominantApproach(counts) {
  const keys = ['direct', 'dialogue', 'eviter'];
  const sorted = [...keys].sort((a, b) => counts[b] - counts[a]);
  const top = sorted[0];
  const tied = keys.filter((key) => counts[key] === counts[top]);
  if (tied.length >= 2) {
    return { key: 'mixte', count: counts[top], counts: { ...counts } };
  }
  return { key: top, count: counts[top], counts: { ...counts } };
}

function getEffects(history) {
  if (!history.length) return null;
  const scored = history.map((entry) => ({ entry, score: sumDeltas(entry.deltas) }));
  const best = scored.reduce((a, b) => (b.score > a.score ? b : a));
  const worst = scored.reduce((a, b) => (b.score < a.score ? b : a));
  const totals = {};
  INDICATOR_KEYS.forEach((key) => {
    totals[key] = history.reduce((sum, entry) => sum + entry.deltas[key], 0);
  });
  return {
    best: best.entry, bestScore: best.score,
    worst: worst.entry, worstScore: worst.score,
    totals
  };
}

/* =====================================================================
   6. VALIDATION DES DONNÉES (exécutée au démarrage et dans les tests)
   ===================================================================== */
function validateGameData() {
  const errors = [];
  const variantIds = Object.keys(VARIANTS);
  const seenChoiceIds = new Set();
  const stages = {};

  variantIds.forEach((id) => {
    const variant = VARIANTS[id];
    if (!variant || variant.id !== id) errors.push(`Variante incohérente : ${id}`);
    if (!Number.isInteger(variant.stage) || variant.stage < 1 || variant.stage > CONFIG.totalSteps) {
      errors.push(`Étape invalide pour ${id}`);
    }
    (stages[variant.stage] = stages[variant.stage] || []).push(id);
    if (!Array.isArray(variant.choices) || variant.choices.length !== 3) {
      errors.push(`${id} doit proposer exactement 3 choix`);
      return;
    }
    variant.choices.forEach((choice, index) => {
      const expectedLetter = ['A', 'B', 'C'][index];
      if (choice.letter !== expectedLetter) errors.push(`${id} : lettre ${choice.letter} au lieu de ${expectedLetter}`);
      if (seenChoiceIds.has(choice.id)) errors.push(`Identifiant de choix dupliqué : ${choice.id}`);
      seenChoiceIds.add(choice.id);
      ['label', 'short', 'decision', 'consequence', 'impact'].forEach((field) => {
        if (typeof choice[field] !== 'string' || !choice[field].trim()) {
          errors.push(`${choice.id} : champ ${field} manquant`);
        }
      });
      if (!['direct', 'dialogue', 'eviter'].includes(choice.approach)) {
        errors.push(`${choice.id} : approche invalide`);
      }
      INDICATOR_KEYS.forEach((key) => {
        if (typeof choice.deltas[key] !== 'number' || !Number.isFinite(choice.deltas[key])) {
          errors.push(`${choice.id} : delta ${key} invalide`);
        }
      });
      if (variant.stage < CONFIG.totalSteps) {
        if (!choice.next || !VARIANTS[choice.next]) {
          errors.push(`${choice.id} : variante suivante absente (${choice.next})`);
        } else if (VARIANTS[choice.next].stage !== variant.stage + 1) {
          errors.push(`${choice.id} : la variante suivante n'est pas à l'étape ${variant.stage + 1}`);
        }
      } else if (choice.next !== null) {
        errors.push(`${choice.id} : un choix de l'étape 9 doit avoir next = null`);
      }
    });
  });

  for (let stage = 1; stage <= CONFIG.totalSteps; stage += 1) {
    if (!stages[stage] || stages[stage].length === 0) errors.push(`Aucune variante pour l'étape ${stage}`);
  }
  if (!stages[1] || stages[1].length !== 1 || stages[1][0] !== CONFIG.firstVariant) {
    errors.push("L'étape 1 doit contenir une seule variante, égale à CONFIG.firstVariant");
  }

  // Toutes les variantes doivent être atteignables depuis la première.
  const seenVariants = new Set();
  const queue = [CONFIG.firstVariant];
  while (queue.length) {
    const id = queue.shift();
    if (seenVariants.has(id) || !VARIANTS[id]) continue;
    seenVariants.add(id);
    VARIANTS[id].choices.forEach((choice) => {
      if (choice.next) queue.push(choice.next);
    });
  }
  variantIds.forEach((id) => {
    if (!seenVariants.has(id)) errors.push(`Variante inatteignable : ${id}`);
  });

  return errors;
}

/* =====================================================================
   7. MOTEUR DE PARTIE
   ===================================================================== */
class GameEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.indicators = createInitialIndicators();
    this.lastDeltas = { ...ZERO_DELTAS };
    this.history = [];
    this.approachCounts = { direct: 0, dialogue: 0, eviter: 0 };
    this.step = 1;
    this.variantId = CONFIG.firstVariant;
    this.selectedChoiceId = null;
    this.pendingNext = null;
    this.lastResult = null;
    this.started = false;
    this.finished = false;
  }

  start() {
    this.reset();
    this.started = true;
    return this.currentVariant;
  }

  get currentVariant() {
    return VARIANTS[this.variantId];
  }

  get currentChoice() {
    return this.currentVariant.choices.find((choice) => choice.id === this.selectedChoiceId) || null;
  }

  selectChoice(choiceId) {
    if (this.finished) return false;
    const exists = this.currentVariant.choices.some((choice) => choice.id === choiceId);
    if (!exists) return false;
    this.selectedChoiceId = choiceId;
    return true;
  }

  validate() {
    const variant = this.currentVariant;
    const choice = this.currentChoice;
    if (!choice || this.finished) return null;

    const before = { ...this.indicators };
    const after = applyDeltas(before, choice.deltas);
    const appliedDeltas = {};
    INDICATOR_KEYS.forEach((key) => {
      appliedDeltas[key] = after[key] - before[key];
    });

    this.indicators = after;
    this.lastDeltas = { ...appliedDeltas };

    const entry = {
      step: variant.stage,
      variantId: variant.id,
      variantTitle: variant.title,
      scene: variant.scene,
      choiceId: choice.id,
      letter: choice.letter,
      label: choice.label,
      short: choice.short,
      approach: choice.approach,
      decision: choice.decision,
      consequence: choice.consequence,
      impact: choice.impact,
      deltas: { ...appliedDeltas },
      nominalDeltas: { ...choice.deltas },
      before,
      after: { ...after }
    };

    this.history.push(entry);
    this.approachCounts[choice.approach] += 1;
    this.pendingNext = choice.next;

    const isLastStage = variant.stage === CONFIG.totalSteps;
    this.finished = isLastStage || !choice.next;

    const transition = choice.next
      ? VARIANTS[choice.next].arrival
      : "La matinée s'achève. Il est temps de lire le bilan des neuf décisions.";

    this.lastResult = {
      variant, choice, entry,
      nextId: choice.next,
      transition
    };
    return this.lastResult;
  }

  continue() {
    if (!this.lastResult) return null;
    if (this.history.length >= CONFIG.totalSteps || !this.pendingNext) {
      this.finished = true;
      this.lastResult = null;
      return { final: true };
    }
    const nextId = this.pendingNext;
    this.variantId = nextId;
    this.step = VARIANTS[nextId].stage;
    this.selectedChoiceId = null;
    this.pendingNext = null;
    this.lastResult = null;
    return { final: false, variant: this.currentVariant };
  }

  getEndingResult() {
    const id = computeEndingId(this.indicators);
    const ending = ENDINGS[id];
    const dominant = getDominantApproach(this.approachCounts);
    return {
      ...ending,
      dominantKey: dominant.key,
      dominantLabel: APPROACH_LABELS[dominant.key].label,
      dominantCount: dominant.count,
      styleText: STYLE_TEXT[dominant.key]
    };
  }

  getClimate() {
    return getClimate(this.indicators);
  }

  getEffects() {
    return getEffects(this.history);
  }
}
'use strict';

/* =====================================================================
   8. INTERFACE UTILISATEUR
   ===================================================================== */
const INDICATOR_BY_KEY = CONFIG.indicators.reduce((map, indicator) => {
  map[indicator.key] = indicator;
  return map;
}, {});

const engine = new GameEngine();
const ui = {};
const state = {
  screen: 'home',
  busy: false
};
let lastFocusedElement = null;

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDelta(value) {
  if (value > 0) return `+${value}`;
  if (value < 0) return `−${Math.abs(value)}`;
  return '0';
}

function deltaClass(value) {
  if (value > 0) return 'positive';
  if (value < 0) return 'negative';
  return 'neutral';
}

function avatarHTML(characterId, size = 'md') {
  const character = CHARACTERS[characterId];
  return `<span class="avatar avatar-${size}" style="--avatar:${character.color}" aria-hidden="true">${character.initials}</span>`;
}

function characterChipHTML(characterId) {
  const character = CHARACTERS[characterId];
  return `<span class="char-chip" style="--avatar:${character.color}">
    ${avatarHTML(characterId, 'sm')}
    <span class="char-chip-name"><strong>${escapeHTML(character.name)}</strong><small>${escapeHTML(character.role)}</small></span>
  </span>`;
}

function deltaChips(deltas) {
  return CONFIG.indicators.map((indicator) => {
    const value = deltas[indicator.key] || 0;
    return `<span class="delta-chip ${deltaClass(value)}" style="--c:${indicator.color}">${indicator.label} <strong>${formatDelta(value)}</strong></span>`;
  }).join('');
}

function cacheDom() {
  const ids = [
    'brand-btn', 'home-btn', 'reset-btn', 'guide-btn', 'fullscreen-btn',
    'topbar-progress', 'step-count', 'step-track', 'step-dots',
    'screen-home', 'screen-game', 'screen-consequence', 'screen-final',
    'dashboard', 'dashboard-consequence',
    'step-kicker', 'scene-title', 'scene-tag', 'scene-counter', 'scene-characters',
    'situation', 'question-title', 'climate', 'scene-card', 'decision-card',
    'choices', 'validate-btn', 'continue-btn', 'modal-root', 'final-wrap',
    'briefing-avatars', 'team-grid', 'home-indicators',
    'consequence-badge', 'consequence-title', 'consequence-subtitle',
    'consequence-letter', 'consequence-decision', 'consequence-immediate',
    'consequence-impact', 'consequence-transition', 'consequence-deltas'
  ];
  ids.forEach((id) => {
    const key = id.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    ui[key] = document.getElementById(id);
  });
  ui.startBtn = document.getElementById('start-btn');
  ui.dashboardGame = ui.dashboard;
  ui.screens = {
    home: ui.screenHome,
    game: ui.screenGame,
    consequence: ui.screenConsequence,
    final: ui.screenFinal
  };
}

/* --------------------------- Accueil --------------------------- */
function renderHome() {
  const characterIds = Object.keys(CHARACTERS);

  ui.briefingAvatars.innerHTML = characterIds.map((id) => avatarHTML(id, 'md')).join('');

  ui.teamGrid.innerHTML = characterIds.map((id) => {
    const character = CHARACTERS[id];
    return `<article class="team-card" style="--accent:${character.color}">
      <div class="team-card-head">
        ${avatarHTML(id, 'lg')}
        <span class="team-role">${escapeHTML(character.role)}</span>
      </div>
      <h3>${escapeHTML(character.name)}</h3>
      <ul class="trait-list">${character.traits.map((trait) => `<li>${escapeHTML(trait)}</li>`).join('')}</ul>
      <p class="team-need">${escapeHTML(character.need)}</p>
      <blockquote class="team-quote">« ${escapeHTML(character.quote)} »</blockquote>
    </article>`;
  }).join('');

  ui.homeIndicators.innerHTML = CONFIG.indicators.map((indicator) => {
    const initial = CONFIG.initialState[indicator.key];
    return `<article class="home-indicator" style="--c:${indicator.color}">
      <div class="home-indicator-head">
        <span class="indicator-icon"><img src="assets/icons/${indicator.icon}.svg" alt=""></span>
        <div>
          <h3>${escapeHTML(indicator.label)}</h3>
          <span class="home-initial">Départ : <strong>${initial} %</strong></span>
        </div>
      </div>
      <p>${escapeHTML(indicator.description)}</p>
      <div class="indicator-bar"><span style="width:${initial}%"></span></div>
    </article>`;
  }).join('');
}

/* --------------------------- Tableaux de bord --------------------------- */
function buildDashboard(container) {
  container.innerHTML = CONFIG.indicators.map((indicator) => {
    const initial = CONFIG.initialState[indicator.key];
    return `<div class="indicator" data-key="${indicator.key}" style="--c:${indicator.color}">
      <div class="indicator-top">
        <span class="indicator-icon"><img src="assets/icons/${indicator.icon}.svg" alt=""></span>
        <div class="indicator-name-wrap">
          <span class="indicator-name">${escapeHTML(indicator.label)}</span>
          <span class="indicator-desc">${escapeHTML(indicator.short)}</span>
        </div>
        <div class="indicator-figures">
          <span class="indicator-value"><strong data-value data-value-raw="${initial}">${initial}</strong><small>%</small></span>
          <span class="indicator-delta neutral" data-delta aria-live="polite">—</span>
        </div>
      </div>
      <div class="indicator-bar"><span data-bar style="width:${initial}%"></span></div>
    </div>`;
  }).join('');
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function animateNumber(el, from, to, duration) {
  if (el._raf) {
    cancelAnimationFrame(el._raf);
    el._raf = null;
  }
  if (from === to || prefersReducedMotion() || typeof requestAnimationFrame === 'undefined') {
    el.textContent = String(to);
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = String(Math.round(from + (to - from) * eased));
    if (progress < 1) {
      el._raf = requestAnimationFrame(step);
    } else {
      el.textContent = String(to);
      el._raf = null;
    }
  };
  el._raf = requestAnimationFrame(step);
}

function updateDashboard(container, indicators, deltas, animate = false) {
  if (!container) return;
  CONFIG.indicators.forEach((indicator) => {
    const key = indicator.key;
    const card = container.querySelector(`.indicator[data-key="${key}"]`);
    if (!card) return;
    const valueEl = card.querySelector('[data-value]');
    const barEl = card.querySelector('[data-bar]');
    const deltaEl = card.querySelector('[data-delta]');
    const target = indicators[key];
    const previous = Number(valueEl.dataset.valueRaw ?? target);
    valueEl.dataset.valueRaw = String(target);

    if (animate) {
      void card.offsetWidth; // force un recalcul avant la transition
      animateNumber(valueEl, previous, target, 850);
      barEl.style.width = `${target}%`;
    } else {
      if (valueEl._raf) {
        cancelAnimationFrame(valueEl._raf);
        valueEl._raf = null;
      }
      valueEl.textContent = String(target);
      barEl.style.width = `${target}%`;
    }

    if (deltas) {
      const variation = deltas[key] || 0;
      deltaEl.textContent = formatDelta(variation);
      deltaEl.className = `indicator-delta ${deltaClass(variation)} pop`;
      deltaEl.setAttribute('aria-label', variation === 0
        ? 'indicateur stable'
        : `${variation > 0 ? 'hausse' : 'baisse'} de ${Math.abs(variation)} points`);
    } else {
      deltaEl.textContent = '—';
      deltaEl.className = 'indicator-delta neutral';
      deltaEl.removeAttribute('aria-label');
    }
  });
}

function syncDashboards() {
  updateDashboard(ui.dashboardGame, engine.indicators, null, false);
  updateDashboard(ui.dashboardConsequence, engine.indicators, null, false);
}

/* --------------------------- Navigation --------------------------- */
function updateStepIndicators() {
  const total = CONFIG.totalSteps;
  const completed = engine.history.length;
  const activeIndex = state.screen === 'game' ? engine.step - 1 : -1;

  [ui.stepTrack, ui.stepDots].forEach((container) => {
    if (!container) return;
    Array.from(container.children).forEach((item, index) => {
      item.classList.toggle('done', index < completed);
      item.classList.toggle('active', index === activeIndex);
      item.classList.toggle('pending', index >= completed && index !== activeIndex);
    });
  });

  if (state.screen === 'final') {
    ui.stepCount.textContent = 'Terminé';
  } else if (state.screen === 'home') {
    ui.stepCount.textContent = `1 / ${total}`;
  } else {
    ui.stepCount.textContent = `${Math.min(engine.step, total)} / ${total}`;
  }
}

function showScreen(name) {
  state.screen = name;
  document.body.dataset.screen = name;

  Object.keys(ui.screens).forEach((key) => {
    ui.screens[key].hidden = key !== name;
  });

  const inGame = name === 'game' || name === 'consequence';
  ui.homeBtn.hidden = !(inGame || name === 'final');
  ui.resetBtn.hidden = !inGame;
  ui.topbarProgress.hidden = name === 'home';

  if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }

  updateStepIndicators();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function buildStepIndicators() {
  const segments = Array.from({ length: CONFIG.totalSteps }, () => '<span class="step-seg"></span>').join('');
  const dots = Array.from({ length: CONFIG.totalSteps }, (_, index) => `<span class="step-dot" title="Étape ${index + 1}">${index + 1}</span>`).join('');
  ui.stepTrack.innerHTML = segments;
  ui.stepDots.innerHTML = dots;
}

/* --------------------------- Écran de jeu --------------------------- */
function restartAnimation(element) {
  element.classList.remove('enter');
  void element.offsetWidth;
  element.classList.add('enter');
}

function animateGameEntry() {
  restartAnimation(ui.sceneCard);
  restartAnimation(ui.decisionCard);
  ui.choices.querySelectorAll('.choice').forEach((choiceEl) => restartAnimation(choiceEl));
}

function renderGame() {
  const variant = engine.currentVariant;
  engine.selectedChoiceId = null;

  ui.stepKicker.textContent = `Étape ${variant.stage} sur ${CONFIG.totalSteps}`;
  ui.sceneTitle.textContent = variant.title;
  ui.sceneTag.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg> ${escapeHTML(variant.scene)}`;
  ui.sceneCounter.textContent = `Situation ${variant.stage} / ${CONFIG.totalSteps}`;
  ui.sceneCharacters.innerHTML = variant.characters.map(characterChipHTML).join('');
  ui.situation.textContent = variant.situation;
  ui.questionTitle.textContent = variant.question;

  ui.choices.innerHTML = variant.choices.map((choice, index) => `
    <button class="choice" type="button" role="radio" aria-checked="false" data-choice="${choice.id}" style="--i:${index}">
      <span class="choice-letter" aria-hidden="true">${choice.letter}</span>
      <span class="choice-text">${escapeHTML(choice.label)}</span>
      <span class="choice-check" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>
      </span>
    </button>
  `).join('');

  ui.validateBtn.disabled = true;
  ui.validateBtn.innerHTML = `Valider la décision
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>`;

  const climate = engine.getClimate();
  ui.climate.className = `climate climate-${climate.level}`;
  ui.climate.innerHTML = `<span class="climate-pill"><span class="climate-dot" aria-hidden="true"></span>${escapeHTML(climate.label)}</span>
    <p>${escapeHTML(climate.text)}</p>`;

  updateStepIndicators();
}

function selectChoice(choiceId) {
  if (state.screen !== 'game' || state.busy) return;
  if (!engine.selectChoice(choiceId)) return;

  const selectedChoice = engine.currentChoice;
  ui.choices.querySelectorAll('.choice').forEach((button) => {
    const isSelected = button.dataset.choice === choiceId;
    button.classList.toggle('selected', isSelected);
    button.setAttribute('aria-checked', isSelected ? 'true' : 'false');
  });

  ui.validateBtn.disabled = false;
  ui.validateBtn.innerHTML = `Valider la réponse ${selectedChoice.letter}
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>`;
}

function selectChoiceByIndex(index) {
  const variant = engine.currentVariant;
  if (!variant.choices[index]) return;
  selectChoice(variant.choices[index].id);
}

function startGame() {
  engine.start();
  syncDashboards();
  renderGame();
  showScreen('game');
  animateGameEntry();
}

/* --------------------------- Conséquence --------------------------- */
function renderConsequence(result) {
  const { variant, choice, entry, transition } = result;
  const isLast = engine.history.length >= CONFIG.totalSteps;

  ui.consequenceBadge.textContent = `Étape ${variant.stage} sur ${CONFIG.totalSteps} · Décision enregistrée`;
  ui.consequenceTitle.textContent = 'Conséquence';
  ui.consequenceSubtitle.textContent = `${variant.title} — ${variant.scene}`;
  ui.consequenceLetter.textContent = choice.letter;
  ui.consequenceDecision.textContent = choice.decision;
  ui.consequenceImmediate.textContent = choice.consequence;
  ui.consequenceImpact.textContent = choice.impact;
  ui.consequenceTransition.textContent = transition;

  ui.consequenceDeltas.innerHTML = CONFIG.indicators.map((indicator) => {
    const key = indicator.key;
    const before = entry.before[key];
    const after = entry.after[key];
    const variation = entry.deltas[key];
    return `<div class="delta-row" data-key="${key}" style="--c:${indicator.color}">
      <div class="delta-row-head">
        <span class="delta-name">
          <span class="indicator-icon"><img src="assets/icons/${indicator.icon}.svg" alt=""></span>
          ${escapeHTML(indicator.label)}
        </span>
        <span class="delta-values">
          <span class="delta-old">${before} %</span>
          <span class="delta-arrow" aria-hidden="true">→</span>
          <strong class="delta-new">${after} %</strong>
          <span class="delta-badge ${deltaClass(variation)}">${formatDelta(variation)}</span>
        </span>
      </div>
      <div class="delta-bar"><span data-delta-bar style="width:${before}%"></span></div>
    </div>`;
  }).join('');

  ui.continueBtn.innerHTML = isLast
    ? `Découvrir le bilan final
       <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`
    : `Continuer
       <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  ui.continueBtn.disabled = true;
}

function animateConsequenceBars(entry) {
  requestAnimationFrame(() => {
    ui.consequenceDeltas.querySelectorAll('.delta-row').forEach((row) => {
      const bar = row.querySelector('[data-delta-bar]');
      const key = row.dataset.key;
      if (bar && entry.after[key] !== undefined) bar.style.width = `${entry.after[key]}%`;
    });
  });
}

function handleValidate() {
  if (state.screen !== 'game' || state.busy) return;
  const result = engine.validate();
  if (!result) return;

  state.busy = true;
  ui.validateBtn.disabled = true;

  renderConsequence(result);
  showScreen('consequence');

  requestAnimationFrame(() => {
    updateDashboard(ui.dashboardGame, engine.indicators, engine.lastDeltas, false);
    updateDashboard(ui.dashboardConsequence, engine.indicators, engine.lastDeltas, true);
    animateConsequenceBars(result.entry);
  });

  restartAnimation(ui.screenConsequence.querySelector('.consequence-card'));
  restartAnimation(ui.screenConsequence.querySelector('.delta-card'));

  window.setTimeout(() => {
    state.busy = false;
    ui.continueBtn.disabled = false;
  }, 420);
}

function handleContinue() {
  if (state.screen !== 'consequence' || state.busy) return;
  const outcome = engine.continue();
  if (!outcome) return;

  if (outcome.final) {
    renderFinal();
    showScreen('final');
    animateFinal();
  } else {
    renderGame();
    showScreen('game');
    animateGameEntry();
  }
  state.busy = false;
}

/* --------------------------- Écran final --------------------------- */
function renderFinal() {
  const ending = engine.getEndingResult();
  const effects = engine.getEffects();
  const indicators = engine.indicators;

  ui.finalWrap.className = `final-wrap ending-${ending.id}`;
  ui.finalWrap.style.setProperty('--ending-accent', ending.accent);

  const indicatorCards = CONFIG.indicators.map((indicator, index) => {
    const value = indicators[indicator.key];
    const start = CONFIG.initialState[indicator.key];
    const totalDelta = value - start;
    return `<div class="final-indicator" data-key="${indicator.key}" style="--c:${indicator.color};--i:${index}">
      <div class="final-indicator-head">
        <span class="indicator-icon"><img src="assets/icons/${indicator.icon}.svg" alt=""></span>
        <span class="final-indicator-name">${escapeHTML(indicator.label)}</span>
        <span class="final-indicator-value"><strong data-final-value>${start}</strong><small>%</small></span>
      </div>
      <div class="indicator-bar"><span data-final-bar style="width:${start}%"></span></div>
      <div class="final-indicator-foot">
        <span>${escapeHTML(indicator.short)}</span>
        <span class="delta-badge ${deltaClass(totalDelta)}">${formatDelta(totalDelta)} vs départ</span>
      </div>
    </div>`;
  }).join('');

  const recap = engine.history.map((entry, index) => `
    <article class="recap-item">
      <div class="recap-head">
        <span class="recap-num">${String(index + 1).padStart(2, '0')}</span>
        <span class="recap-stage">${escapeHTML(entry.variantTitle)}</span>
      </div>
      <p class="recap-choice"><span class="recap-letter">${entry.letter}</span>${escapeHTML(entry.short)}</p>
      <div class="recap-deltas">${deltaChips(entry.deltas)}</div>
    </article>
  `).join('');

  const totalsChips = INDICATOR_KEYS.map((key) => {
    const indicator = INDICATOR_BY_KEY[key];
    const total = indicators[key] - CONFIG.initialState[key];
    return `<span class="total-chip" style="--c:${indicator.color}">${indicator.label} <strong>${formatDelta(total)}</strong></span>`;
  }).join('');

  const styleCounts = ['direct', 'dialogue', 'eviter'].map((key) => `
    <span class="style-count" style="--style-color:${key === 'direct' ? '#fb7185' : key === 'dialogue' ? '#34d399' : '#fbbf24'}">
      <strong>${engine.approachCounts[key]}</strong> ${escapeHTML(APPROACH_LABELS[key].plural.toLowerCase())}
    </span>
  `).join('');

  const bestTag = effects.bestScore < 0 ? 'Décision la moins coûteuse' : 'Décision la plus bénéfique';
  const worstTag = effects.worstScore > 0 ? 'Décision la plus modeste' : 'Décision la plus coûteuse';

  const lessons = ending.lessons.map((lesson, index) => `
    <article class="lesson-card">
      <span class="lesson-num">${String(index + 1).padStart(2, '0')}</span>
      <h3>${escapeHTML(lesson.title)}</h3>
      <p>${escapeHTML(lesson.text)}</p>
    </article>
  `).join('');

  ui.finalWrap.innerHTML = `
    <div class="final-hero">
      <div class="final-hero-copy">
        <span class="ending-badge"><span class="ending-dot" aria-hidden="true"></span>${escapeHTML(ending.badge)}</span>
        <h1 id="final-title">${escapeHTML(ending.title)}</h1>
        <p class="ending-tagline">${escapeHTML(ending.tagline)}</p>
        <p class="ending-narrative">${escapeHTML(ending.narrative)}</p>
        <div class="ending-style">
          <div class="ending-style-head">
            <span class="section-kicker">Lecture de votre parcours</span>
            <span class="style-pill">${escapeHTML(ending.dominantLabel)} · ${ending.dominantCount} décision${ending.dominantCount > 1 ? 's' : ''} sur 9</span>
          </div>
          <p>${escapeHTML(ending.styleText)}</p>
          <div class="style-counts">${styleCounts}</div>
        </div>
        <div class="final-actions">
          <button class="btn btn-primary btn-lg" id="replay-btn" type="button">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.6-6.3L3 8M3 3v5h5"/></svg>
            Rejouer
          </button>
          <button class="btn btn-ghost btn-lg" id="final-home-btn" type="button">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8M5 10v10h14V10"/></svg>
            Revenir à l'accueil
          </button>
        </div>
      </div>
      <aside class="final-score-card" aria-label="Indicateurs finaux">
        <span class="section-kicker">État final de l'équipe</span>
        <h2>Quatre lectures, un seul bilan</h2>
        <div class="final-indicators">${indicatorCards}</div>
        <p class="final-score-note">Les seuils de fin combinent plusieurs indicateurs. La confiance et la cohésion sont évaluées séparément de l'avancement.</p>
      </aside>
    </div>

    <section class="final-section" aria-labelledby="effects-title">
      <div class="section-head compact">
        <div>
          <span class="section-kicker">Effets marquants</span>
          <h2 id="effects-title">Ce que vos décisions ont produit</h2>
        </div>
        <p>Le classement compare la somme des quatre variations de chaque décision. Les chiffres sont pédagogiques et fictifs.</p>
      </div>
      <div class="effects-grid">
        <article class="effect-card effect-best">
          <span class="effect-tag">${bestTag}</span>
          <h3>${escapeHTML(effects.best.variantTitle)}</h3>
          <p><span class="recap-letter">${effects.best.letter}</span>${escapeHTML(effects.best.short)}</p>
          <div class="recap-deltas">${deltaChips(effects.best.deltas)}</div>
        </article>
        <article class="effect-card effect-worst">
          <span class="effect-tag">${worstTag}</span>
          <h3>${escapeHTML(effects.worst.variantTitle)}</h3>
          <p><span class="recap-letter">${effects.worst.letter}</span>${escapeHTML(effects.worst.short)}</p>
          <div class="recap-deltas">${deltaChips(effects.worst.deltas)}</div>
        </article>
        <article class="effect-card effect-total">
          <span class="effect-tag">Évolution globale depuis le départ</span>
          <h3>Du briefing à la livraison</h3>
          <div class="total-chips">${totalsChips}</div>
        </article>
      </div>
    </section>

    <section class="final-section" aria-labelledby="recap-title">
      <div class="section-head compact">
        <div>
          <span class="section-kicker">Votre parcours</span>
          <h2 id="recap-title">Le récapitulatif des neuf décisions</h2>
        </div>
        <p>Chaque ligne reprend la situation traversée, la réponse retenue et ses effets réels sur les quatre indicateurs.</p>
      </div>
      <div class="recap-grid">${recap}</div>
    </section>

    <section class="final-section" aria-labelledby="lessons-title">
      <div class="section-head compact">
        <div>
          <span class="section-kicker">À retenir</span>
          <h2 id="lessons-title">Trois enseignements pour la suite</h2>
        </div>
      </div>
      <div class="lessons-grid">${lessons}</div>
    </section>

    <div class="final-cta">
      <div>
        <span class="section-kicker">Nouvelle partie</span>
        <h2>Une autre équipe, d'autres décisions ?</h2>
        <p>Rejouez et faites évoluer le vote : chaque parcours active des situations et des conséquences différentes.</p>
      </div>
      <button class="btn btn-primary btn-lg" id="replay-btn-bottom" type="button">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.6-6.3L3 8M3 3v5h5"/></svg>
        Rejouer
      </button>
    </div>
  `;

  ui.finalWrap.querySelectorAll('#replay-btn, #replay-btn-bottom').forEach((button) => {
    button.addEventListener('click', replayGame);
  });
  const homeButton = ui.finalWrap.querySelector('#final-home-btn');
  if (homeButton) homeButton.addEventListener('click', () => goHome(false));
}

function animateFinal() {
  requestAnimationFrame(() => {
    const indicators = engine.indicators;
    ui.finalWrap.querySelectorAll('.final-indicator').forEach((card) => {
      const key = card.dataset.key;
      const target = indicators[key];
      const start = CONFIG.initialState[key];
      const valueEl = card.querySelector('[data-final-value]');
      const barEl = card.querySelector('[data-final-bar]');
      if (valueEl) animateNumber(valueEl, start, target, 950);
      if (barEl) barEl.style.width = `${target}%`;
    });
  });
}

function replayGame() {
  engine.start();
  state.busy = false;
  syncDashboards();
  renderGame();
  showScreen('game');
  animateGameEntry();
}

/* --------------------------- Accueil, abandon, réinitialisation --------------------------- */
function goHome(force = false) {
  const inProgress = state.screen === 'game' || state.screen === 'consequence';
  if (inProgress && !force) {
    openModal({
      title: 'Quitter la partie ?',
      bodyHTML: '<p>La progression en cours et les indicateurs seront perdus. Vous pourrez recommencer depuis le début.</p>',
      actions: [
        { label: 'Continuer la partie', variant: 'btn-ghost', onClick: closeModal },
        {
          label: 'Quitter la partie', variant: 'btn-danger',
          onClick: () => {
            closeModal();
            engine.reset();
            syncDashboards();
            showScreen('home');
          }
        }
      ]
    });
    return;
  }
  engine.reset();
  syncDashboards();
  showScreen('home');
}

function confirmRestart() {
  if (state.screen !== 'game' && state.screen !== 'consequence') return;
  openModal({
    title: 'Recommencer la partie ?',
    bodyHTML: '<p>Les décisions déjà prises et les quatre indicateurs seront réinitialisés. Cette action est immédiate.</p>',
    actions: [
      { label: 'Annuler', variant: 'btn-ghost', onClick: closeModal },
      {
        label: 'Recommencer', variant: 'btn-danger',
        onClick: () => {
          closeModal();
          engine.start();
          state.busy = false;
          syncDashboards();
          renderGame();
          showScreen('game');
          animateGameEntry();
        }
      }
    ]
  });
}

/* --------------------------- Modales et guide --------------------------- */
function trapFocus(event) {
  if (event.key !== 'Tab') return;
  const modal = ui.modalRoot.querySelector('.modal');
  if (!modal) return;
  const focusable = Array.from(modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
    .filter((element) => !element.disabled && element.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function closeModal() {
  if (ui.modalRoot.hidden) return;
  ui.modalRoot.hidden = true;
  ui.modalRoot.innerHTML = '';
  document.body.classList.remove('modal-open');
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function' && document.contains(lastFocusedElement)) {
    lastFocusedElement.focus();
  }
  lastFocusedElement = null;
}

function openModal({ title, bodyHTML, actions = [] }) {
  lastFocusedElement = document.activeElement;
  ui.modalRoot.hidden = false;
  document.body.classList.add('modal-open');
  ui.modalRoot.innerHTML = `
    <div class="modal-backdrop" data-close="true"></div>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button class="modal-close" type="button" aria-label="Fermer la fenêtre" data-close="true">×</button>
      <h2 id="modal-title">${escapeHTML(title)}</h2>
      <div class="modal-body">${bodyHTML}</div>
      <div class="modal-actions"></div>
    </div>
  `;
  const actionsContainer = ui.modalRoot.querySelector('.modal-actions');
  actions.forEach((action) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `btn ${action.variant || 'btn-ghost'}`;
    button.textContent = action.label;
    button.addEventListener('click', action.onClick);
    actionsContainer.appendChild(button);
  });
  ui.modalRoot.querySelectorAll('[data-close]').forEach((element) => {
    element.addEventListener('click', closeModal);
  });
  const modal = ui.modalRoot.querySelector('.modal');
  modal.addEventListener('keydown', trapFocus);
  const focusTarget = actionsContainer.querySelector('.btn-primary')
    || actionsContainer.querySelector('.btn-danger')
    || ui.modalRoot.querySelector('.modal-close');
  requestAnimationFrame(() => { if (focusTarget) focusTarget.focus(); });
}

function openGuide() {
  openModal({
    title: "Guide de l'animateur",
    bodyHTML: `
      <p>Ce jeu se joue en direct, sans vote électronique ni connexion Internet. Le public vote à main levée ; vous sélectionnez la réponse majoritaire sur l'écran.</p>
      <ol class="guide-list">
        <li><strong>Lire la situation</strong> et la question affichées, puis repérer les personnages concernés.</li>
        <li><strong>Faire voter</strong> le public entre les réponses A, B et C à main levée.</li>
        <li><strong>Sélectionner</strong> la réponse majoritaire, puis <strong>valider la décision</strong>.</li>
        <li><strong>Lire la conséquence</strong> et les variations des quatre indicateurs.</li>
        <li><strong>Continuer</strong> vers la situation suivante, qui dépend des choix précédents.</li>
      </ol>
      <div class="guide-keys">
        <span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> ou <kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> sélectionner une réponse</span>
        <span><kbd>Entrée</kbd> valider ou continuer</span>
        <span><kbd>Échap</kbd> fermer une fenêtre</span>
      </div>
      <p class="guide-note">Aucune conséquence n'est affichée avant la validation. Les quatre indicateurs restent visibles en haut de l'écran pendant toute la partie. Le bouton <strong>Plein écran</strong> aide à projeter l'interface.</p>
    `,
    actions: [{ label: 'Fermer', variant: 'btn-primary', onClick: closeModal }]
  });
}

/* --------------------------- Plein écran --------------------------- */
async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } else if (document.exitFullscreen) {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.warn('Le mode plein écran est indisponible dans ce navigateur.', error);
  }
}

function updateFullscreenButton() {
  const active = Boolean(document.fullscreenElement);
  const label = ui.fullscreenBtn.querySelector('span');
  if (label) label.textContent = active ? 'Quitter le plein écran' : 'Plein écran';
  ui.fullscreenBtn.title = active ? 'Quitter le plein écran' : 'Passer en plein écran';
  ui.fullscreenBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
}

/* --------------------------- Événements clavier --------------------------- */
function handleKeydown(event) {
  if (!ui.modalRoot.hidden) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
    }
    return;
  }

  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
  const key = event.key.toLowerCase();

  if (state.screen === 'game') {
    if (key === '1' || key === 'a') {
      event.preventDefault();
      selectChoiceByIndex(0);
    } else if (key === '2' || key === 'b') {
      event.preventDefault();
      selectChoiceByIndex(1);
    } else if (key === '3' || key === 'c') {
      event.preventDefault();
      selectChoiceByIndex(2);
    } else if (event.key === 'Enter') {
      if (target && target.tagName === 'BUTTON') return;
      event.preventDefault();
      if (!state.busy && engine.selectedChoiceId) handleValidate();
    }
  } else if (state.screen === 'consequence') {
    if (event.key === 'Enter') {
      if (target && target.tagName === 'BUTTON') return;
      event.preventDefault();
      if (!state.busy) handleContinue();
    }
  }
}

/* --------------------------- Démarrage --------------------------- */
function setupEvents() {
  ui.startBtn.addEventListener('click', startGame);
  ui.brandBtn.addEventListener('click', () => goHome(false));
  ui.homeBtn.addEventListener('click', () => goHome(false));
  ui.resetBtn.addEventListener('click', confirmRestart);
  ui.guideBtn.addEventListener('click', openGuide);
  ui.fullscreenBtn.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', updateFullscreenButton);

  ui.choices.addEventListener('click', (event) => {
    const button = event.target.closest('.choice');
    if (button) selectChoice(button.dataset.choice);
  });
  ui.validateBtn.addEventListener('click', handleValidate);
  ui.continueBtn.addEventListener('click', handleContinue);
  document.addEventListener('keydown', handleKeydown);
}

function boot() {
  cacheDom();
  const errors = validateGameData();
  if (errors.length) {
    console.error('[Chef de projet] Données de jeu invalides :', errors);
  }

  renderHome();
  buildStepIndicators();
  buildDashboard(ui.dashboardGame);
  buildDashboard(ui.dashboardConsequence);
  syncDashboards();
  setupEvents();
  updateFullscreenButton();
  showScreen('home');
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
}

/* Export Node pour les tests automatisés (sans effet dans le navigateur). */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CONFIG,
    CHARACTERS,
    VARIANTS,
    ENDINGS,
    APPROACH_LABELS,
    STYLE_TEXT,
    INDICATOR_KEYS,
    clamp,
    createInitialIndicators,
    applyDeltas,
    getClimate,
    computeEndingId,
    getDominantApproach,
    getEffects,
    validateGameData,
    GameEngine
  };
}
