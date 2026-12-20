import type { ProjectContent } from "../types";


export const projectsContent: ProjectContent[] = [
    {
        slug: "chordopus",
        name: "ChordOpus",
        headline: "Un carnet d'accords pour guitaristes, utilisé avant le DAW",
        description: `
            ChordOpus est une application web pour écrire des progressions d'accords sur un manche de guitare.
            Les guitaristes entendent chaque progression immédiatement et l'exportent en MIDI vers n'importe quelle
            station de travail audionumérique (DAW). Elle s'installe comme une application native (une application
            web progressive, ou PWA) et fonctionne hors connexion.
        `,
        role: "Développeur solo : conception du produit, moteur de théorie musicale, modèles d'apprentissage automatique et développement full-stack",
        period: "Janvier 2026 – aujourd'hui",
        problem: `
            Les DAW affichent l'harmonie sur un piano roll, une grille conçue pour le piano. Un piano possède
            une touche pour chaque note. Un manche de guitare est une grille de six cordes et vingt-quatre frettes
            où la même note apparaît à plusieurs endroits, si bien qu'un simple accord de do majeur peut se jouer
            d'une dizaine de façons. Quelques DAW proposent une vue guitare, mais elle se contente surtout
            d'afficher les notes déjà saisies. Elle n'aide pas à choisir un doigté : le guitariste doit encore
            déterminer quelle position jouer et quels enchaînements d'accords demandent le moins de déplacement
            de la main. Un DAW est de plus un studio de production complet, bien plus que ce dont un guitariste
            a besoin pour écrire une chanson.
        `,
        solution: `
            ChordOpus ne remplace pas le DAW : il intervient en amont, comme Figma intervient avant le code.
            Les guitaristes trouvent ou jouent des accords sur un manche interactif, les entendent aussitôt,
            et les organisent en progressions. Un moteur de notation classe les doigtés selon leur facilité
            d'exécution et retient les enchaînements qui demandent le moins de déplacement de la main.
            Une chaîne de Markov d'ordre variable (VMM) suggère l'accord suivant directement dans le navigateur,
            sans connexion. Un réseau de neurones côté serveur (un LSTM), capable d'adapter ses suggestions
            au style musical choisi, est en cours de développement pour une offre Premium prévue. Les utilisateurs
            Premium bénéficieront du LSTM en ligne et basculeront vers le VMM hors connexion. La progression
            terminée s'exporte en MIDI vers BandLab, Ableton Live, FL Studio ou tout autre DAW.
        `,
        features: [
            "Recherche d'accords par symbole (Cmaj7, Dm9, et d'autres), avec diagrammes de manche en SVG",
            "Doigtés classés selon leur jouabilité, à partir des limites physiques d'une main humaine",
            "Manche interactif (6 cordes, 24 frettes) qui nomme l'accord joué",
            "Lecture instantanée des accords avec Tone.js",
            "Contrôles de lecture : boucle, tempo (BPM), signature rythmique, métronome, et motifs de grattage ou d'arpège",
            "Grille d'arrangement composée de blocs d'accords, avec des doigtés alternatifs pour chaque accord",
            "Conduite des voix fondée sur le système CAGED, pour que les enchaînements d'accords restent confortables pour la main",
            "Suggestions d'accord suivant hors connexion, via un VMM dans le navigateur",
            "Suggestions d'accord suivant sensibles au style, via un LSTM côté serveur (en cours)",
            "Offre Premium avec suggestions du LSTM en ligne et du VMM hors connexion (prévu)",
            "Import MIDI qui convertit les notes en accords selon des règles fixes et reproductibles (prévu)",
        ],
        highlights: [
            "Hors connexion par conception : chaque fonctionnalité locale, y compris les suggestions du VMM, fonctionne sans connexion",
            "Logique musicale isolée dans un paquet autonome, @chordopus/core, séparé de l'interface et de l'audio",
            "Chaque saisie d'accord (symbole tapé, manche, fichier MIDI ou jeu de données) convertie vers un seul format typé, ChordAST, fondé sur la notation Harte",
            "Le LSTM s'exécutera via ONNX Runtime, ce qui dispense PyTorch en production",
        ],
        challenges: [
            {
                challenge: "Un accord admet de nombreux doigtés valides, et certains d'entre eux ne peuvent être joués par une main réelle.",
                resolution: "Chaque position est notée et classée selon les limites physiques d'une main humaine.",
            },
            {
                challenge: "Des suggestions sensibles au style exigent un modèle serveur, mais l'application doit continuer de fonctionner hors connexion.",
                resolution: "Une conception hybride. Un petit VMM, stocké en JSON, s'exécute dans le navigateur pour chaque utilisateur. Les utilisateurs Premium recevront le LSTM serveur en ligne, et le VMM prendra le relais hors connexion.",
            },
            {
                challenge: "Les accords proviennent de plusieurs sources, dans des formats différents : symboles tapés, notes du manche, fichiers MIDI et corpus ChoCo.",
                resolution: "Tous sont convertis vers un même format, ChordAST, qui conserve la fondamentale, la qualité, les intervalles et la note de basse, en suivant la notation Harte.",
            },
        ],
        tech: [
            "React",
            "TypeScript",
            "Django",
            "REST API",
            "PostgreSQL",
            "Neon",
            "Python",
            "PyTorch",
            // "ONNX Runtime",
        ],
        endline: `
            ChordOpus est le projet de mon mémoire de licence, et je prévois de le développer au-delà du mémoire.
            Je veille à une interface claire, des réponses rapides et une théorie musicale juste.
        `,
        status: "in-progress",
        links: {
            live: "https://chordopus.vercel.app",
        },
    },
    {
        slug: "events-guru",
        name: "Events Guru",
        role: "Développeur backend",
        period: "Octobre 2026 – aujourd'hui",
        headline: "Une plateforme de billetterie événementielle, avec un backend sécurisé construit en Laravel",
        description: `
            Events Guru est une plateforme de billetterie événementielle construite par GemmaS, le studio logiciel
            que j'ai cofondé. Elle gère les événements, les catégories de billets proposées pour chacun, et les
            commandes passées par les clients. Je construis son API backend, que l'équipe a d'abord bâtie sur
            Supabase avant de la faire migrer vers Laravel 13 avec l'authentification Sanctum.
        `,
        problem: `
            Un service de billetterie événementielle doit définir des événements, vendre des billets à plusieurs
            niveaux de prix, et enregistrer chaque achat de façon fiable. La première version du backend tournait
            sur Supabase, un service hébergé qui limitait le contrôle de l'équipe sur la base de données, les règles
            de sécurité et les cas particuliers qui apparaissent à mesure qu'un projet grandit. L'équipe souhaitait
            maîtriser entièrement son infrastructure backend et rester libre de la faire évoluer dans le temps.
        `,
        solution: `
            Le backend est une API Laravel organisée autour de cinq entités : User, Event, TicketTier, Order
            et OrderItem. Sanctum délivre les jetons d'API, et chaque table utilise des clés primaires UUID,
            de sorte que les identifiants ne peuvent pas être devinés à partir de leur séquence.
        `,
        features: [
            "Gestion des événements pour les organisateurs",
            "Plusieurs catégories de billets par événement",
            "Commandes combinant plusieurs catégories de billets en un seul achat",
            "Authentification par jeton avec Laravel Sanctum",
            "Clés primaires UUID sur chaque table",
        ],
        highlights: [
            "Schéma repensé selon les conventions Laravel plutôt que traduit depuis le SQL d'origine",
            "Sécurité décidée au niveau du schéma, avant le premier déploiement",
        ],
        challenges: [
            {
                challenge: "Traduire le schéma SQL de Supabase table par table aurait conservé une structure qui ne correspond pas aux conventions Laravel.",
                resolution: "J'ai réécrit le schéma autour des modèles Eloquent, des migrations et des relations.",
            },
            {
                challenge: "J'apprenais Laravel tout en construisant l'API.",
                resolution: "J'ai étudié le cœur du système avant d'écrire les premières migrations, afin que le modèle de données soit arrêté avant qu'aucun point d'accès n'en dépende.",
            },
        ],
        tech: ["Laravel", "PHP", "REST API", "Neon", "PostgreSQL"],
        endline: `
            Une plateforme de billetterie dont le backend est conçu pour le déploiement, avec une sécurité
            intégrée au modèle de données dès l'origine.
        `,
        status: "in-progress",
        // links: { github: "..." }, // add it when the repository is public
    },
    {
        slug: "next-chord-predictor",
        name: "Next-Chord Predictor",
        headline: "Prédiction hors connexion de l'accord suivant avec des modèles n-gramme et chaîne de Markov d'ordre variable",
        description: `
            Deux modèles statistiques qui prédisent l'accord suivant d'une progression : un modèle n-gramme (v1)
            et une chaîne de Markov d'ordre variable (v2). Les deux sont exportés sous forme de petits fichiers JSON
            qui alimentent les suggestions d'accords hors connexion de ChordOpus.
        `,
        role: "Développeur solo : traitement des données, modélisation, évaluation et intégration dans @chordopus/core",
        period: "2026",
        problem: `
            ChordOpus doit suggérer l'accord suivant pendant qu'un guitariste écrit une progression, y compris
            sans connexion internet. Un gros modèle côté serveur ne peut donc pas être la seule option.
            Le moteur de suggestion doit être assez léger pour se charger dans le navigateur, et assez rapide
            pour répondre instantanément.
        `,
        solution: `
            Les modèles traitent une progression d'accords comme une phrase, chaque accord y tenant lieu de mot.
            La version 1 est un modèle n-gramme. Elle a d'abord été entraînée sur les seuls fichiers .lab du corpus
            McGill Billboard. L'entraînement utilise désormais le corpus ChoCo, qui inclut les données McGill Billboard.
            Le modèle compte la fréquence à laquelle un accord en suit un autre et transforme ces décomptes en
            probabilités. Il prédit l'accord suivant à partir d'un nombre fixe d'accords précédents.
            La version 2 est une chaîne de Markov d'ordre variable, qui supprime cette limite fixe : elle ne remonte
            plus loin dans la séquence que lorsqu'un contexte plus long améliore la prédiction. Les deux modèles
            sont exportés en JSON et chargés par @chordopus/core, si bien que les prédictions s'exécutent
            entièrement dans le navigateur.
        `,
        features: [
            "Analyse des annotations d'accords .txt du corpus McGill Billboard",
            "Entraînement sur le corpus ChoCo, qui inclut les données McGill Billboard",
            "v1 : probabilités n-gramme pour chaque transition d'accord à accord",
            "v2 : chaîne de Markov d'ordre variable qui adapte sa profondeur de contexte",
            "Liste classée des accords suivants les plus probables pour toute séquence",
            "Export vers de petits fichiers de modèle JSON",
            "Intégration côté navigateur dans @chordopus/core",
        ],
        highlights: [
            "Construit à partir de zéro, sans bibliothèque de modélisation prête à l'emploi",
            "Conçu pour s'exécuter entièrement hors connexion dans le navigateur",
        ],
        tech: ["Python", "scikit-learn"],
        endline: `
            Ces modèles constituent le socle hors connexion du moteur de suggestion de ChordOpus.
            Leurs limites, principalement un contexte court et l'absence de sensibilité au style musical,
            sont précisément ce que le LSTM de ChordOpus doit résoudre ensuite.
        `,
        status: "in-progress",
        links: {},
    },
    {
        slug: "chainon",
        name: "Chainon",
        headline: "De petits outils à contrat clair, appelés par un même exécuteur partagé, depuis un assistant IA ou un terminal",
        description: `
            Chainon est une boîte à outils Python personnelle. Chaque outil, appelé un chaînon, déclare un nom
            et la forme de ses entrées et sorties (son contrat). Un exécuteur partagé unique retrouve un outil
            par son nom, vérifie ses arguments, l'exécute et journalise l'appel. Les outils s'utilisent aujourd'hui
            depuis la ligne de commande. Un serveur MCP prévu (Model Context Protocol, le standard qui permet
            à un assistant IA d'appeler des outils externes) lui permettra de les choisir et de les appeler lui-même.
        `,
        role: "Développeur solo",
        period: "Octobre 2026 – aujourd'hui",
        problem: `
            Un assistant IA qui appelle des outils a besoin de plus qu'une simple liste de fonctions. Sans garde-fous,
            trois choses peuvent mal tourner : un appel erroné transmet de mauvaises données à l'étape suivante
            sans avertissement, un outil écrit ou envoie ce qu'il ne devrait pas, et chaque interface (un terminal,
            un client IA, une future application) appelle les outils à sa manière et contourne les vérifications.
            Chainon est conçu autour de ces trois risques, que son document d'architecture détaille.
        `,
        solution: `
            Chaque outil est une fonction Python unique, enregistrée via un décorateur qui consigne son nom
            et son contrat. L'exécuteur partagé est le seul moyen d'appeler un outil. Il retrouve l'outil
            (et suggère des noms proches en cas de faute de frappe), vérifie les arguments, appelle un point
            d'ancrage de permissions, exécute l'outil, et écrit une ligne de journal. Pour l'instant, ce point
            d'ancrage de permissions n'est qu'un simulacre qui autorise tous les appels. La ligne de commande
            passe déjà par l'exécuteur, et le serveur MCP comme l'interface de bureau prévus feront de même,
            si bien qu'aucune interface ne peut contourner les vérifications. Les outils actuels génèrent des PDF
            mis en forme à partir d'une description JSON, permettent à une IA de vérifier le résultat, et lisent
            l'état d'un dépôt git. La validation des entrées et sorties, une couche de permissions et une base
            de connaissances (des notes stockées sous forme de fichiers liés en texte brut) sont conçues mais
            pas encore construites.
        `,
        features: [
            "Ligne de commande qui liste les outils, en décrit un, ou en exécute un avec des arguments JSON (en ligne, depuis un fichier, ou depuis l'entrée standard)",
            "Résultats JSON sur la sortie standard et erreurs sur la sortie d'erreur",
            "Outils déclarés via un décorateur qui exige un nom explicite et un contrat d'entrées et de sorties ; un nom en double échoue dès l'import du module",
            "Journal des appels, avec une ligne JSON par exécution",
            "files.pdf : transforme une description JSON en PDF mis en forme, avec des blocs de contenu (tableaux, listes, encadrés, images, colonnes, et plus), polices, couleurs et marges personnalisées, sauts de page, sections numérotées, et une table des matières liée avec numéros de page",
            "Gabarits de marque avec leurs propres réglages par défaut (palette, polices, page de garde)",
            "files.pdf.options, files.pdf.preview et files.pdf.inspect : listent ce qu'un document peut contenir, rendent les pages en images ou en planches-contacts, et lisent le texte, les liens, le plan et les polices de tout PDF",
            "swe.git.changes : résumé en lecture seule d'un dépôt (branche, fichiers indexés, non indexés et non suivis, diffs raccourcis, et objets des derniers commits)",
        ],
        highlights: [
            "Un seul exécuteur pour toutes les interfaces : la ligne de commande l'utilise déjà, et aucune interface n'appelle un outil directement",
            "Outils autonomes : chacun garde ses ressources (gabarits, polices) à ses côtés et importe les bibliothèques lourdes à l'intérieur de la fonction, si bien qu'une dépendance manquante ne casse que cet outil",
            "Les erreurs d'une description PDF sont rejetées avec leur emplacement exact et une suggestion « vouliez-vous dire », plutôt qu'ignorées",
            "Réponses courtes par défaut, pour qu'une IA consomme moins de jetons",
            "Conception écrite avant le code : un document d'architecture avec une politique de permissions qui refuse par défaut, et sept conditions qui feront passer les permissions dans une couche séparée",
        ],
        challenges: [
            {
                challenge: "Une IA qui construit un PDF ne peut pas voir le résultat.",
                resolution: "Deux outils lui permettent de vérifier son travail. preview rend les pages sous forme d'une planche-contact unique, et inspect renvoie des faits sous forme de données : texte, liens, plan et polices.",
            },
            {
                challenge: "Chaque réponse d'outil coûte des jetons à une IA, et les premières versions en renvoyaient trop.",
                resolution: "Les réponses sont désormais courtes par défaut. Les parties volumineuses (texte des pages, ancres, liste complète des options) ne sont renvoyées que sur demande, et la taille des images est plafonnée.",
            },
        ],
        tech: [
            "Python",
            "Jinja2",
            "WeasyPrint",
            "pypdf",
            "Poppler",
            "HTML and CSS",
            "MCP (planned)",
        ],
        endline: `
            Chainon est un projet personnel que je construis pièce par pièce, et je l'utilise déjà pour produire
            mes propres documents. L'exécuteur, la ligne de commande et les outils PDF fonctionnent dès aujourd'hui.
            La validation des entrées, les permissions, la base de connaissances et le serveur MCP sont conçus
            mais pas encore construits.
        `,
        status: "in-progress",
        // links: { github: "..." }, // add it when the repository is public
    },
];
