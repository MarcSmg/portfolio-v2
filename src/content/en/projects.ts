import type { ProjectContent } from "../types";


export const projectsContent: ProjectContent[] = [
    {
        slug: "chordopus",
        name: "ChordOpus",
        headline: "A chord sketchbook for guitarists, used before the DAW",
        description: `
            ChordOpus is a web app for writing chord progressions on a guitar fretboard.
            Guitarists hear each progression immediately and export it as MIDI to any digital audio workstation (DAW).
            It installs like a native app (a progressive web app, or PWA) and works offline.
        `,
        role: "Solo developer: product design, music theory engine, ML models, and full-stack implementation",
        period: "Jan 2026 – present",
        problem: `
            DAWs show harmony on a piano roll, a grid designed for the piano. A piano has one key for each note.
            A guitar fretboard is a grid of 6 strings and 24 frets where the same note appears in several places,
            so a single chord such as C major can be played in a dozen ways. A few DAWs offer a guitar view,
            but it mostly displays notes the user has already entered. It does not help choose a fingering,
            so the guitarist must still work out which shape to play and which chord changes need the least hand movement.
            A DAW is also a full production studio, which is far more than a guitarist needs to write a song.
        `,
        solution: `
            ChordOpus does not replace the DAW. It comes before it, the way Figma comes before code.
            Guitarists find or play chords on an interactive fretboard, hear them immediately, and arrange them into progressions.
            A scoring engine ranks fingerings by how easy they are to play and chooses the changes that need the least hand movement.
            A Variable-Order Markov Model (VMM) suggests the next chord directly in the browser, without a connection.
            A server-side neural network (an LSTM) that adapts its suggestions to the chosen musical style is in progress for a planned Premium plan.
            Premium users will get the LSTM online and switch to the VMM when they are offline.
            The finished progression is exported as MIDI to BandLab, Ableton Live, FL Studio, or any other DAW.
        `,
        features: [
            "Chord search by symbol (Cmaj7, Dm9, and others), with SVG fretboard diagrams",
            "Fingerings ranked by playability, based on the physical limits of a human hand",
            "Interactive fretboard (6 strings, 24 frets) that names the chord you play",
            "Instant chord playback with Tone.js",
            "Playback controls: loop, tempo (BPM), time signature, metronome, and strumming or arpeggio patterns",
            "Arrangement grid made of chord blocks, with alternative fingerings for each chord",
            "Voice leading based on the CAGED system, so chord changes stay comfortable for the hand",
            "Offline next-chord suggestions from a VMM in the browser",
            "Style-aware next-chord suggestions from a server-side LSTM (in progress)",
            "Premium plan with LSTM suggestions online and the VMM when offline (planned)",
            "MIDI import that converts notes into chords with fixed, repeatable rules (planned)",
        ],
        highlights: [
            "Offline-first: every local feature, including VMM suggestions, works without a connection",
            "Music logic kept in a standalone package, @chordopus/core, separate from the interface and the audio",
            "Every chord input (typed symbol, fretboard, MIDI file, or dataset) converted into one typed format, ChordAST, based on Harte notation",
            "The LSTM will run through ONNX Runtime, so PyTorch is not needed in production",
        ],

        challenges: [
            {
                challenge: "A chord has many valid fingerings, and some of them cannot be played by a real hand.",
                resolution: "Each position is scored and ranked against the physical limits of a human hand.",
            },
            {
                challenge: "Style-aware suggestions need a server model, but the app must keep working offline.",
                resolution: "A hybrid design. A small VMM, stored as JSON, runs in the browser for every user. Premium users will get the server LSTM when online, and the VMM will take over when they are offline.",
            },
            {
                challenge: "Chords arrive from several sources in different formats: typed symbols, fretboard notes, MIDI files, and the ChoCo corpus.",
                resolution: "All of them are converted into one format, ChordAST, which stores the root, quality, intervals, and bass note and follows Harte notation.",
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
            ChordOpus is my Bachelor's thesis project, and I plan to develop it beyond the thesis.
            I focus on a clear interface, fast responses, and correct music theory.
        `,
        status: "in-progress",
        links: {
            live: "https://chordopus.vercel.app",
        },
    },
    {
        slug: "events-guru",
        name: "Events Guru",
        role: "Backend developer",
        period: "Oct 2026 – present",
        headline: "An event ticketing platform, with a secure backend built in Laravel",
        description: `
            Events Guru is an event ticketing platform built by GemmaS, the software studio I co-founded.
            It manages events, the ticket tiers offered for each event, and the orders customers place.
            I build its backend API, which the team first built on Supabase and then moved to Laravel 13 with Sanctum authentication.
        `,
        problem: `
            An event ticketing service must define events, sell tickets at several price levels, and record each purchase reliably.
            The first version of the backend ran on Supabase, a hosted service that limited the team's control over the database,
            the security rules, and the edge cases that appear as a project grows.
            The team wanted to own its backend infrastructure fully and remain free to change it over time.
        `,
        solution: `
            The backend is a Laravel API organized around five entities: User, Event, TicketTier, Order, and OrderItem.
            Sanctum issues API tokens, and every table uses UUID primary keys, so identifiers cannot be guessed from their sequence.
        `,
        features: [
            "Event management for organizers",
            "Several ticket tiers per event",
            "Orders that combine several ticket tiers in one purchase",
            "Token-based authentication with Laravel Sanctum",
            "UUID primary keys on every table",
        ],
        highlights: [
            "Schema redesigned with Laravel conventions rather than translated from the original SQL",
            "Security decided at the schema level, before the first deployment",
        ],
        challenges: [
            {
                challenge: "Translating the Supabase SQL schema table by table would have kept a structure that does not fit Laravel conventions.",
                resolution: "I rewrote the schema around Eloquent models, migrations, and relationships.",
            },
            {
                challenge: "I was learning Laravel while building the API.",
                resolution: "I studied the core of the system before writing the first migrations, so the data model was settled before any endpoint depended on it.",
            },
        ],
        tech: ["Laravel", "PHP", "REST API", "Neon", "PostgreSQL"],
        endline: `
            A ticketing platform whose backend is designed for deployment, with security built into the data model from the start.
        `,
        status: "in-progress",
        // links: { github: "..." }, // add it when the repository is public
    },
    {
        slug: "next-chord-predictor",
        name: "Next-Chord Predictor",
        headline: "Offline next-chord prediction with n-gram and Variable-Order Markov models",
        description: `
            Two statistical models that predict the next chord in a progression: an n-gram model (v1)
            and a Variable-Order Markov Model (v2). Both are exported as small JSON files
            that power offline chord suggestions in ChordOpus.
        `,
        role: "Solo developer: data processing, modeling, evaluation, and integration into @chordopus/core",
        period: "2026",
        problem: `
            ChordOpus must suggest the next chord while a guitarist writes a progression, including without an internet connection.
            A large server model therefore cannot be the only option. The suggestion engine must be small enough to load
            in the browser and fast enough to answer immediately.
        `,
        solution: `
            The models treat a chord progression like a sentence, with each chord as a word.
            Version 1 is an n-gram model. It was first trained on the McGill Billboard .lab files alone.
            Training now uses the ChoCo corpus, which includes the McGill Billboard data.
            The model counts how often one chord follows another and turns those counts into probabilities.
            It predicts the next chord from a fixed number of previous chords.
            Version 2 is a Variable-Order Markov Model, which removes that fixed limit:
            it looks further back in the sequence only when the longer context helps the prediction.
            Both models are exported as JSON and loaded by @chordopus/core, so predictions run entirely in the browser.
        `,
        features: [
            "Parsing of the McGill Billboard .txt chord annotations",
            "Training on the ChoCo corpus, which includes the McGill Billboard data",
            "v1: n-gram probabilities for each chord-to-chord transition",
            "v2: Variable-Order Markov Model that adapts how far back it looks",
            "Ranked list of the most likely next chords for any sequence",
            "Export to small JSON model files",
            "Browser-side integration into @chordopus/core",
        ],
        highlights: [
            "Built from first principles, without an off-the-shelf modeling library",
            "Designed to run fully offline in the browser",
        ],
        tech: ["Python", "scikit-learn"],
        endline: `
            These models are the offline base of the ChordOpus suggestion engine.
            Their limits, mainly a short context and no awareness of musical style, are what the ChordOpus LSTM addresses next.
        `,
        status: "in-progress",
        links: {},
    },
    {
        slug: "chainon",
        name: "Chainon",
        headline: "Small tools with clear contracts, called through one shared runner by an AI assistant or a terminal",
        description: `
            Chainon is a personal Python toolkit. Each tool, called a chaînon, declares a name and the shape
            of its inputs and outputs (its contract). One shared runner finds a tool by name, checks its arguments,
            runs it, and logs the call. Today the tools are used from the command line. A planned MCP server
            (Model Context Protocol, the standard that lets AI assistants call external tools) will let an AI assistant choose and call them.
        `,
        role: "Solo developer",
        period: "Oct 2026 – present",
        problem: `
            An AI assistant that calls tools needs more than a list of functions. Without safeguards, three things can go wrong:
            a bad call passes wrong data to the next step without warning, a tool writes or sends something it should not,
            and each interface (a terminal, an AI client, a future app) calls tools in its own way and skips the checks.
            Chainon is designed around these three risks, which its architecture document describes in detail.
        `,
        solution: `
            Each tool is one Python function, registered with a decorator that records its name and contract.
            The shared runner is the only way to call a tool. It finds the tool (and suggests close names after a typo),
            checks the arguments, calls a permission hook, runs the tool, and writes one log line.
            For now, the permission hook is a placeholder that allows every call.
            The command line already goes through the runner, and the planned MCP server and desktop interface will use it too,
            so no interface can skip the checks. The current tools generate styled PDFs from a JSON description,
            let an AI check the result, and read the state of a git repository.
            Input and output validation, a permissions layer, and a knowledge base (notes stored as plain linked files)
            are designed but not built yet.
        `,
        features: [
            "Command line that lists the tools, describes one, or runs one with JSON arguments (inline, from a file, or from standard input)",
            "JSON results on standard output and errors on standard error",
            "Tools declared with a decorator that requires an explicit name and an input and output contract; a duplicate name fails as soon as the module is imported",
            "Call log with one JSON line per run",
            "files.pdf: turns a JSON description into a styled PDF with content blocks (tables, lists, callouts, images, columns, and more), custom fonts, colors, and margins, page breaks, numbered sections, and a linked table of contents with page numbers",
            "Brand templates with their own defaults (palette, fonts, title page)",
            "files.pdf.options, files.pdf.preview, and files.pdf.inspect: list what a document can contain, render pages as images or contact sheets, and read the text, links, outline, and fonts of any PDF",
            "swe.git.changes: read-only summary of a repository (branch, staged, unstaged, and untracked files, shortened diffs, and recent commit subjects)",
        ],
        highlights: [
            "One runner for every interface: the command line already uses it, and no interface calls a tool directly",
            "Self-contained tools: each keeps its assets (templates, fonts) beside it and imports heavy libraries inside the function, so a missing dependency breaks only that tool",
            "Errors in a PDF description are rejected with their exact location and a \"did you mean\" suggestion, instead of being ignored",
            "Short answers by default, so an AI spends fewer tokens",
            "Design written before the code: an architecture document with a permissions policy that denies by default, and seven conditions that will move permissions into a separate layer",
        ],
        challenges: [
            {
                challenge: "An AI that builds a PDF cannot see the result.",
                resolution: "Two tools let it check its work. preview renders the pages into one contact sheet, and inspect returns facts as data: text, links, outline, and fonts.",
            },
            {
                challenge: "Every tool answer costs an AI tokens, and the first versions returned too much.",
                resolution: "Answers are now short by default. Bulky parts (page text, anchors, the full option list) are returned only on request, and image sizes are capped.",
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
            The runner, the command line, and the PDF tools work today. Input validation, permissions, the knowledge base,
            and the MCP server are designed and not built yet.
        `,
        status: "in-progress",
        // links: { github: "..." }, // add it when the repository is public
    },
];