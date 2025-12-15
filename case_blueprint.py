from dataclasses import dataclass
from typing import List, Dict

@dataclass
class SuspectBlueprint:
    name: str
    role: str
    truths: List[str]
    lies: List[str]
    secrets: List[str]
    motive: str

@dataclass
class CaseBlueprint:
    title: str
    setting: str
    victim: str
    time_of_death: str
    location: str
    weapon: str
    killer: str
    suspects: List[SuspectBlueprint]
    clues: List[str]
