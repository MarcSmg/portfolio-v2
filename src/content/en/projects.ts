import type { ProjectContent } from "../types";


export const projectsContent: ProjectContent[] = [
    {
        slug: "chordopus",
        name: "ChordOpus",
        headline: "A harmonic sketchbook for guitarists, before the DAW",
        description: `
            An installable, offline-first web app (PWA) for sketching chord progressions on a guitar fretboard,
            hearing them instantly and exporting them to MIDI for any DAW.
        `,
        role: "Solo developer: product design, music theory engine, ML models and full-stack implementation",
        period: "2026 - 2027",
        // duration: "5 months (Nov 2026 - Mar 2027)",
        problem: `
            Every DAW shows harmony on a piano-roll grid. Piano notes sit in one dimension, but guitar notes sit in two
            (6 strings x 24 frets), so one chord like C major can be played a dozen different ways. DAWs only ever show the piano shape,
            and that leaves the guitarist to work out later which shape to play and which transitions need the least hand movement.
            DAWs are also full production studios, which is far too much for someone who just wants to write a song on guitar.
        `,
        solution: `
            ChordOpus is not another production studio. It is a harmonic sketchbook that comes before the DAW, the way Figma comes before code.
            Guitarists search or play chords on an interactive fretboard, hear them right away and arrange them into progressions.
            A playability scoring and voice-leading engine picks positions a real hand can play with minimal movement.
            Next-chord suggestions come from a hybrid model: a VMM that runs offline in the browser, and a genre-aware LSTM on the server for Premium users.
            The finished idea is exported as MIDI into BandLab, Ableton Live, FL Studio and similar tools.
        `,
        features: [
            "Chord search by symbol (Cmaj7, Dm9...) with SVG fretboard diagrams",
            "Playability ranking of fingerings based on human hand constraints",
            "Interactive 6-string x 24-fret fretboard with reverse chord identification",
            "Real-time chord playback with Tone.js",
            "Playback controls: loop, BPM, time signature, metronome and strumming/arpeggio patterns",
            "Block-based arrangement grid with fingering variants per chord",
            "Ergonomic voice leading based on the CAGED system",
            "Next-chord suggestions: offline VMM in the browser, genre-aware LSTM (Pop/Rock, Jazz, Folk) for Premium",
            "MIDI import with deterministic chord transcription",
            "Export to PNG, JPG, SVG, MIDI, WAV and MP3",
        ],
        highlights: [
            "Offline-first PWA: every local feature, including VMM suggestions, works without a connection",
            "Graceful fallback from the server LSTM to the local VMM when the network or server is down",
            "Music logic isolated in a standalone @chordopus/core package, separate from UI and audio",
            "Every chord input (symbol, fretboard, MIDI, dataset) normalized into one typed ChordAST in Harte syntax",
            "Performance targets: under 50 ms for harmonic computation, under 10 ms for VMM predictions, VMM model under 500 KB",
            "LSTM served through ONNX Runtime to keep PyTorch out of production",
        ],
        challenges: [
            {
                challenge: "One chord can have dozens of theoretically valid fingerings, and many of them are physically impossible to play.",
                resolution: "Biomechanical constraints (max fret span, at most 4 fingers outside barres, consistent muted strings) score and rank every position.",
            },
            {
                challenge: "Smart, style-aware suggestions need a server model, but the app has to keep working offline.",
                resolution: "A hybrid design: a lightweight VMM exported as JSON runs in the browser, and the LSTM only adds long-range, genre-aware suggestions when it can be reached.",
            },
            {
                challenge: "Chords come from many sources (typed symbols, fretboard notes, MIDI files, the ChoCo corpus) in different formats.",
                resolution: "A single canonical ChordAST representation (pitch-class root, quality, intervals, bass) aligned with Harte notation.",
            },
        ],
        tech: [
            "React",
            "TypeScript",
            "Tone.js",
            "tonal",
            "@tonejs/midi",
            "PWA",
            "Django REST Framework",
            "PostgreSQL",
            "Neon",
            "Python",
            "PyTorch",
            "ONNX Runtime",
        ],
        endline: `
            ChordOpus is my Bachelor's thesis project and a product I want to grow beyond it.
            Development pays close attention to UI clarity, performance and the correctness of musical logic,
            with unit and integration tests at every step.
        `,
        status: "in-progress",
        links: {
            live: "https://chordopus.vercel.app"
        }
    },
    {
        slug: "next-chord-predictor",
        name: "Next-Chord Predictor",
        headline: "Offline chord prediction with n-gram and Variable-Order Markov models",
        description: `
            Statistical language models for chord progressions, built in two versions: an n-gram baseline (v1)
            and a Variable-Order Markov Model (v2). Both are exported as lightweight JSON files that power
            offline chord suggestions in ChordOpus.
        `,
        role: "Solo: data processing, modeling, evaluation and integration into @chordopus/core",
        period: "2026",
        problem: `
            ChordOpus needs to suggest the next chord while a guitarist is arranging a progression, even without an internet connection.
            That rules out a heavy server-side model as the only option: the suggestion engine has to be small enough
            to ship to the browser and fast enough to answer instantly.
        `,
        solution: `
            Chord progressions are treated like sentences, with chords as words.
            v1 is an n-gram model: chord annotations from the McGill Billboard .lab files are parsed, and transition counts
            are turned into probabilities that predict the next chord from a fixed number of previous chords.
            v2 is a Variable-Order Markov Model, which removes that fixed limit. It only looks further back in the sequence
            when the longer context appears often enough in the training data, or when doing so meaningfully changes the prediction.
            Both models are exported as JSON and loaded by @chordopus/core, so predictions run entirely client-side.
        `,
        features: [
            "Parsing of McGill Billboard .lab chord annotations",
            "v1: n-gram transition probabilities between chords",
            "v2: Variable-Order Markov Model with adaptive context length",
            "Ranked list of the most likely next chords for a given sequence",
            "Export to lightweight JSON models",
            "Client-side integration into @chordopus/core",
        ],
        highlights: [
            "Built from first principles rather than with an off-the-shelf library",
            "Designed to run fully offline in the browser",
            "v2 targets: under 10 ms per prediction and a model file under 500 KB",
        ],
        tech: ["Python", "Regex", "JSON", "TypeScript", "@chordopus/core"],
        endline: `
            These statistical models are the offline foundation of ChordOpus's suggestion engine.
            Their limits, mainly short context and no awareness of musical style, are what the Style-Aware Chord LSTM project addresses next.
        `,
        status: "in-progress",
        links: {}
    },
    {
        slug: "chainon",
        name: "Chainon",
        headline: "Small tools with contracts and one shared runner, for an AI assistant or a terminal to call",
        description: `
        A personal Python toolkit made of small tools (chaînons), each declared with a name and an input/output contract.
        A single runner finds a tool by name, checks its arguments, runs it and logs the call.
        It is used from a command line today; an MCP server, so that an AI assistant can pick and call the tools, is planned.
    `,
        role: "Solo developer",
        period: "Oct 2026 - present",
        problem: `
        An AI assistant that can call tools needs more than a list of functions. Nothing stops a bad call from silently passing wrong data
        to the next step, a tool from writing or sending something it should not, or each interface (a terminal, an AI client, a future app)
        from calling tools in its own way and skipping the checks.
        Chainon is designed around these risks, which its architecture notes describe in detail.
    `,
        solution: `
        Every tool is one Python function registered with a decorator that records its name and contract. A shared runner is the only way in:
        it looks the tool up (suggesting close names on a typo), checks that the arguments fit, calls a permission hook
        (a placeholder that allows everything for now), runs the tool and writes one log line.
        The command line already goes through it, and the planned MCP server and desktop interface will use the same runner,
        so no interface can bypass the checks. The current tools generate styled PDFs from a JSON description, let an AI check the result,
        and read the state of a git repository.
        Input and output validation, a permissions layer and a knowledge base (notes as plain linked files) are designed but not built yet.
    `,
        features: [
            "Command line: list the tools, describe one, run one with JSON arguments (inline, from a file or from stdin)",
            "JSON results on stdout, errors on stderr, and distinct exit codes (tool failed, bad input or unknown tool, permission denied)",
            "Tools declared with a decorator: explicit name, input and output contract; a duplicate name fails at import",
            "Call log: one JSON line per run with the caller, the tool, the argument names (never the values), the outcome and the duration",
            "files.pdf: renders a JSON description into a PDF with 8 styles and 16 content blocks (tables, lists, callouts, images, columns...), custom fonts, colors, margins, page breaks, section numbering and a linked table of contents with page numbers",
            "Brand templates that carry their own defaults (palette, fonts, title page), such as the GemmaS template with three title page layouts",
            "files.pdf.options, files.pdf.preview and files.pdf.inspect: describe what a document can contain, render pages as images or contact sheets, and read the text, links, outline and fonts of any PDF",
            "swe.git.changes: read-only summary of a repository (branch, staged, unstaged and untracked files, clipped diffs, recent commit subjects)",
            "52 tests covering the runner, the command line, the git tool and the PDF tools",
        ],
        highlights: [
            "One runner for every front door: the command line already uses it, and by design no interface calls a tool directly",
            "Tools are self-contained: their assets (templates, fonts) live next to them, and heavy libraries are imported inside the function so a missing dependency breaks only one tool",
            "A mistake in a PDF description is rejected with its exact location and a 'did you mean' suggestion instead of being silently ignored",
            "Tool answers stay small by default, so an AI pays for fewer tokens (the options tool answers with an index of about 300 tokens instead of about 8,000)",
            "Design written before the code: an architecture document with a permissions policy that denies by default and seven conditions that make permissions a separate layer",
        ],
        challenges: [
            {
                challenge: "An AI that builds a PDF cannot see it.",
                resolution: "Two tools let it check its work: preview renders the pages into one contact sheet, and inspect returns facts as data (text, links, outline, fonts, colors).",
            },
            {
                challenge: "Every tool answer costs an AI tokens, and the first versions answered with too much.",
                resolution: "Answers are small by default and bulky parts are opt-in (page text, anchors, the full option list), and image sizes are bounded. A build-and-check cycle on a 10-page document dropped from about 5,200 to about 1,200 tokens (estimated).",
            },
            {
                challenge: "The PDF engine laid out a flex item with a negative margin wrongly, leaving an empty line of space on a title page.",
                resolution: "Found by measuring the layout boxes, then fixed by shifting the text another way. A test now fails if the extra gap comes back.",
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
        Chainon is a personal project that I build one piece at a time, and I already use it to produce my own documents.
        The runner, the command line and the PDF tools work today; input validation, permissions, the knowledge base and the MCP server are designed and still to build.
    `,
        status: "in-progress",
        // links: { github: "..." }  // add it when the repository is public
    },
    // {
    //     slug: "sportly",
    //     name: "Sportly",
    //     headline: "A social network for athletes",
    //     description: "A social networking platform designed specifically for athletes to connect, share their training progress, and find workout partners.",
    //     problem: `
    //         Many athletes struggle to find a community that understands their specific needs and goals. 
    //         Existing social networks are often too broad and don't cater to the unique aspects of athletic training and motivation.
    //     `,
    //     solution: `
    //         Sportly aims to create a dedicated space for athletes to share their training routines, progress photos, and connect with others who have similar fitness goals. 
    //         The platform will include features like workout tracking, goal setting, and a community forum for advice and support.
    //     `,
    //     tech: ["React", "TypeScript", "Supabase", "PostgreSQL"],
    //     endline: `
    //         Sportly is being developed as a responsive web application with a focus on user engagement, community building, and providing valuable tools for athletes of all levels.
    //     `,
    //     status: "completed",
    //     links: {
    //         live: "https://sportlyconnect.vercel.app"
    //     }
    // },
    // {
    //     slug: "plume",
    //     name: "Plume",
    //     headline: "A digital platform for African literature",
    //     description: "Plume is a digital infrastructure dedicated to promoting Beninese and African literature. It does more than host texts: it creates an economic ecosystem around writing, allowing authors to progressively monetize their work based on real engagement.",
    //     problem: `
    //         The literature market in Africa faces many challenges, including limited distribution, piracy, and a lack of support for emerging authors. 
    //         Existing platforms do not effectively address these issues, leaving many literary talents without growth opportunities.
    //     `,
    //     solution: `
    //         Plume aims to create a digital platform that enables authors to publish and monetize their work progressively. 
    //         By using a subscription or pay-per-use model, authors can generate revenue based on real reader engagement while gaining greater visibility for their works.
    //     `,
    //     tech: ["React", "TypeScript", "REST API", "Express.js", "Prisma", "Supabase", "PostgreSQL"],
    //     endline: `
    //         Plume is being developed as a responsive web application, with particular attention to user experience, data security, and building a dynamic community around African literature.
    //     `,
    //     status: "in-progress",
    //     links: {
    //         live: "https://plume-benin.vercel.app"
    //     }
    // },
    // {
    //     slug: "qr-it",
    //     name: "QRIt",
    //     headline: "A QR code generator",
    //     description: "A web application for generating QR codes from user input.",
    //     problem: `
    //         This project originated from a need to quickly generate QR codes for various purposes, 
    //         such as sharing links or contact information.
    //     `,
    //     solution: `
    //         The goal is to provide a user-friendly interface for creating QR codes with customizable options, 
    //         including size, color, and error correction level.
    //     `,
    //     tech: ["React", "TypeScript", "Laravel", "REST API", "MySQL"],
    //     endline: `
    //         QRIt is being developed as a responsive web application, focusing on ease of use and visual appeal.
    //     `,
    //     status: "in-progress",
    //     links: {
    //         github: "https://github.com/MarcSmg/qrcode-maker.git",
    //     }
    // },
    {
        slug: "bde-ifri",
        name: "BDE IFRI Website",
        headline: "Website for the BDE of IFRI",
        description: "A website for the BDE of IFRI, a student organization at IFRI.",
        problem: `
            The BDE of IFRI needed a modern and user-friendly website to showcase their events, activities, and provide information to students.
        `,
        solution: `
            The goal was to create a visually appealing and easy-to-navigate website that effectively communicates the BDE's mission and engages the student community.
        `,
        tech: ["React", "TypeScript", "Tailwind CSS", "Express.js", "REST API", "Supabase", "PostgreSQL"],
        endline: `
            The BDE IFRI website was developed with a focus on responsive design, accessibility, and providing a seamless user experience.
        `,
        status: "completed",
        links: {
            live: "https://bde-ifri.vercel.app"
        }
    }
];
