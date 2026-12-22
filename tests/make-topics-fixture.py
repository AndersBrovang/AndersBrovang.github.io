"""Record what newsmon's own keyword matching answers, for tests/osint.test.js.

Usage: python tests/make-topics-fixture.py path/to/newsmon > tests/fixtures/topics.json
"""

import json
import sys
import tomllib
import unicodedata
from pathlib import Path

newsmon = Path(sys.argv[1])
sys.path.insert(0, str(newsmon / "src" / "newsmon"))
from topics import Topic  # noqa: E402

config = tomllib.loads((newsmon / "newsmon.example.toml").read_text(encoding="utf-8"))
keywords = [k for topic in config["topics"] for k in topic["keywords"]]
keywords += [
    "sabotage", "*angreb*", "angreb", "*sanktion*", "c++", "a.b", "eu", "straße*", "(test)",
    "cyber  attack", "*", "50%", "e-mail*", "skib*fart",
]
texts = [
    "Suspected SABOTAGE at sea", "The sabotaged cable", "Sanktionerne virker", "Handelssanktioner",
    "Cyberangrebet er slut", "Klubben køber angrebsspiller", "Cyberangreb", "A wave of cyber-attacks",
    "A cyber\n attack", "Cyber chief under attack", "SØKABEL beskadiget", "Bug in C++ library",
    "Vitamin C found", "Hackerangreb lammer kommune", "Hospital hit by ransomware",
    "Søkabler i Østersøen beskadiget", "EU vedtager nye sanktioner efter sabotage",
    "Shadow fleet tanker detained", "Parliament votes for export restrictions on chips",
    "Council gives sanction to new bridge", unicodedata.normalize("NFD", "Skyggeflåden vokser"),
    "Hauptstraße gesperrt", "HAUPTSTRASSE", "Straßen", "a.b and aXb", "Neu in Europa", "EU-listen",
    "sanktion_liste", "sanktion2027", "Over 50% (test) of e-mails", "Skibsfart og skibsluftfart", "",
]
json.dump(
    [
        {"text": text, "keywords": list(Topic("t", tuple(k for k in keywords if k != "*")).matching_keywords(text))}
        for text in texts
    ] + [{"all": [k for k in keywords if k != "*"]}],
    sys.stdout, ensure_ascii=False, indent=1,
)
