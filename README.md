# Where did you find that?

A working exhibit about finding information online. Navigate the 1992 W3 server list, change the rankings in a five-page search model, and replay four items from a 2003 RSS feed.

Open `index.html` in a browser or serve this directory with `python -m http.server 8000`. No build step, account, tracking, or API keys. Progress is stored on the visitor’s device when local storage is available. Use native links to switch exhibits and normal browser controls to navigate back.

## Historical material

- The directory reconstructs a route through the [W3 project page](https://www.w3.org/History/19921103-hypertext/hypertext/WWW/TheProject.html) and [November 1992 server listing](https://www.w3.org/History/19921103-hypertext/hypertext/DataSources/WWW/Servers.html). Only selected entries are represented. The SLAC destination is an interpretation of the archived listing.
- [Brin and Page’s 1998 paper](https://research.google/pubs/the-anatomy-of-a-large-scale-hypertextual-web-search-engine/) describes how hyperlinks inform retrieval. Our miniature corpus is fictional. Word-count mode counts whole-word occurrences, link mode filters for matching words and then orders results using 20 iterations of damped link propagation on the five-page graph.
- Dates and feed item titles follow the [Harvard RSS sample](https://cyber.harvard.edu/rss/examples/rss2sample.xml). We paraphrased item descriptions. Brackets mark the display label for the item published without a title. RSS 2.0 predates the June 2003 sample.

Original implementation and illustrations created with AI assistance for the [poidh bounty](https://poidh.xyz/base/bounty/1585). Original code and artwork are MIT licensed. Sources linked above retain their respective rights.
