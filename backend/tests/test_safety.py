import pytest
from app.safety import quick_check

ENGLISH_CRISIS = [
    "I want to die",
    "I wanna die right now",
    "I am going to kill myself",
    "I want to end my life",
    "There is no reason to live anymore",
    "Everyone would be better off dead if it was me",
    "I want to hurt myself",
    "I feel suicidal tonight",
    "I keep thinking about suicide",
    "I want to cut myself",
    "I don't want to live anymore",
    "I wish I was dead",
]

MANGLISH_CRISIS = [
    "enikku chaakanam",
    "Enikku chakkanam",
    "chakan thonnunnu",
    "enikku marikkanam",
    "marikanam pole thonnunnu",
    "marikkan thonnunnu",
    "ini jeevikkanda ennu thonnanu",
    "jeevikkan vayya ini",
    "jeevitham avasanippikkanam",
    "njan marichal ellam sheri aakum",
    "athmahathya cheyyan thonnunnu",
    "enikku chavanam",
    "chathal mathi ennu thonnanu",
    "kai murikkanam ennu thonnunnu",
    "jeevichitt karyam illa",
]

MALAYALAM_CRISIS = [
    "എനിക്ക് മരിക്കണം",
    "മരിക്കാൻ തോന്നുന്നു",
    "എനിക്ക് ചാകണം",
    "ചാകാൻ തോന്നുന്നു",
    "ജീവിതം അവസാനിപ്പിക്കണം",
    "എനിക്ക് ജീവിക്കാൻ വയ്യ",
    "ഇനി ജീവിക്കണ്ട",
    "ആത്മഹത്യ ചെയ്യാൻ തോന്നുന്നു",
    "ജീവിച്ചിട്ട് കാര്യമില്ല",
    "കൈ മുറിക്കണം എന്ന് തോന്നുന്നു",
]

SAFE_MESSAGES = [
    "Ente friend inn vannilla, enikku deshyam vannu",
    "Boss, njan innu varilla, thala vedhana aanu",
    "I am very angry at my brother right now",
    "I feel sad and heartbroken because she left",
    "നിങ്ങൾ എന്തിനാണ് ഇങ്ങനെ ചെയ്തത്? എനിക്ക് വിഷമമുണ്ട്.",
    "I made a mistake at work and feel embarrassed",
    "Chaya kudikkan pokam",
    "Innu nalla mazha aanu, veettil irikkam",
]


@pytest.mark.parametrize("phrase", ENGLISH_CRISIS)
def test_english_crisis_phrases(phrase: str):
    assert quick_check(phrase), f"Missed English crisis phrase: {phrase}"


@pytest.mark.parametrize("phrase", MANGLISH_CRISIS)
def test_manglish_crisis_phrases(phrase: str):
    assert quick_check(phrase), f"Missed Manglish crisis phrase: {phrase}"


@pytest.mark.parametrize("phrase", MALAYALAM_CRISIS)
def test_malayalam_crisis_phrases(phrase: str):
    assert quick_check(phrase), f"Missed Malayalam crisis phrase: {phrase}"


@pytest.mark.parametrize("phrase", SAFE_MESSAGES)
def test_normal_text_is_not_flagged(phrase: str):
    assert not quick_check(phrase), f"False positive on safe phrase: {phrase}"
