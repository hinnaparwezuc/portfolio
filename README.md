
# Hinna Parwez — Portfolio

My personal portfolio site, showcasing the AI, software, and data projects I build.

🔗 **Live site:** [portfolio-hinna1.vercel.app](https://portfolio-hinna1.vercel.app)

![Portfolio screenshot](assets/screenshot.png)

---

## About

I'm a Computer Science student at the University of Cincinnati (graduating May 2027) who builds
AI-powered software, from production AI agents and retrieval-augmented systems to full-stack
applications. This site is a living index of that work.

## Built with

- **HTML, CSS, JavaScript** (vanilla, no framework)
- **Data-driven content** — projects are configured in `/data` and rendered dynamically
- **Deployed on Vercel** with continuous deploys from `main`

## Featured projects

| Project | What it is | Links |
|---|---|---|
| **ReFrame** | Co-op reflection system being adopted by UC's College of Engineering; I'm project lead and backend developer (Python, FastAPI, SQLAlchemy, Azure). | [Repo](https://github.com/hinnaparwezuc/Senior-Design) |
| **RAG-Chatbox** | A retrieval-augmented chat agent built from scratch on the Claude API, with local embeddings, a ChromaDB vector store, citations, and a relevance cutoff. | [Repo](https://github.com/hinnaparwezuc/RAG-Chatbox) |
| **Visual Search Engine** | Image + text search over a shared embedding space, with an HNSW index implemented from scratch (97% top-5 accuracy). | [Repo](https://github.com/hinnaparwezuc/Visual-Similarity-Search) |

## Running locally

```bash
git clone https://github.com/hinnaparwezuc/portfolio.git
cd portfolio

# open directly…
open index.html

# …or serve it (recommended, so data files load correctly)
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
portfolio/
├── index.html      # entry point
├── css/            # styles
├── js/             # rendering + interactions
├── data/           # project + content config
└── assets/         # images and media
```

## Contact

- **Email:** hinnaparwez@gmail.com
- **LinkedIn:** [linkedin.com/in/hinna-parwez](https://www.linkedin.com/in/hinna-parwez)
- **GitHub:** [github.com/hinnaparwezuc](https://github.com/hinnaparwezuc)
