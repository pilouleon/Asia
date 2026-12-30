"""Récupère des photos libres de droits sur Wikimedia Commons pour chaque lieu
et génère src/data/images.json.

Usage : python3 scripts/fetch_images.py
"""
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://commons.wikimedia.org/w/api.php"
UA = "LP-ASIA-travel-page/1.0 (static personal travel page)"
PER_PLACE = 4

# clé -> (requête, mots dont au moins un doit figurer dans le titre du fichier)
PLACES = {
    # Sri Lanka
    "lk-hero": ("Nine Arch Bridge Ella train", ["nine arch", "ella"]),
    "sigiriya": ("Sigiriya rock fortress", ["sigiriya"]),
    "pidurangala": ("Pidurangala rock view Sigiriya", ["pidurangala"]),
    "dambulla": ("Dambulla cave temple", ["dambulla"]),
    "polonnaruwa": ("Polonnaruwa Gal Vihara", ["polonnaruwa", "gal vihara"]),
    "kandy": ("Temple of the Tooth Kandy", ["tooth", "dalada", "kandy"]),
    "peradeniya": ("Peradeniya Royal Botanic Gardens", ["peradeniya"]),
    "nuwara": ("Nuwara Eliya tea plantation", ["nuwara", "tea"]),
    "train-ella": ("train Badulla line hill country Sri Lanka", ["train", "railway", "rail"]),
    "ella-nine-arch": ("Nine Arch Bridge Demodara", ["nine arch", "demodara"]),
    "little-adams": ("Little Adam's Peak Ella", ["adam"]),
    "ella-rock": ("Ella Rock Ella Gap", ["ella rock", "ella gap", "ella-rock"]),
    "udawalawe": ("Udawalawe elephants", ["udawalawe"]),
    "yala": ("Yala National Park leopard", ["yala"]),
    "mirissa": ("Mirissa beach", ["mirissa"]),
    "mirissa-whale": ("blue whale Sri Lanka Mirissa", ["whale"]),
    "weligama": ("Weligama", ["weligama"]),
    "tangalle": ("Tangalle beach", ["tangalle"]),
    "galle": ("Galle Fort lighthouse", ["galle"]),
    "negombo": ("Negombo fishing boats lagoon", ["negombo"]),
    "hurulu": ("elephants Minneriya National Park", ["minneriya", "kaudulla", "hurulu", "habarana"]),
    "kandy-lake": ("Kandy Lake", ["kandy"]),
    "kandyan-dance": ("Kandyan dance", ["kandyan", "dance", "dancer"]),
    "ramboda": ("Ramboda falls", ["ramboda"]),
    "tea-pluckers": ("tea pluckers Sri Lanka", ["tea"]),
    "horton": ("Horton Plains World's End", ["horton", "world's end", "worlds end"]),
    "bakers-falls": ("Baker's Falls Horton Plains", ["baker"]),
    "gregory-lake": ("Gregory Lake Nuwara Eliya", ["gregory", "nuwara"]),
    "ravana": ("Ravana Falls waterfall Ella", ["fall"]),
    "liptons": ("Haputale tea estate", ["lipton", "haputale", "dambatenne"]),
    "lk-curry": ("Sri Lankan rice and curry", ["curry"]),
    "yala-leopard": ("Sri Lankan leopard Yala", ["leopard"]),
    "sloth-bear": ("Sri Lankan sloth bear", ["sloth bear", "melursus"]),
    "udawalawe-transit": ("Elephant Transit Home Udawalawe", ["transit", "udawalawe"]),
    "goyambokka": ("Goyambokka beach Tangalle", ["goyambokka", "tangalle"]),
    "rekawa": ("sea turtle Sri Lanka beach", ["sri lanka", "rekawa", "kosgoda", "srilanka"]),
    "mulkirigala": ("Mulkirigala rock temple", ["mulkirigala"]),
    "hiriketiya": ("Hiriketiya", ["hiriketiya", "dickwella", "dikwella", "dikwela"]),
    "weligama-surf": ("surfing Sri Lanka", ["surf"]),
    "coconut-hill": ("Coconut Tree Hill Mirissa", ["coconut", "mirissa"]),
    "parrot-rock": ("Parrot Rock Mirissa", ["parrot", "mirissa"]),
    "galle-ramparts": ("Galle Fort ramparts sunset", ["galle"]),
    "jungle-beach": ("Rumassala Galle", ["jungle", "rumassala"]),
    "peace-pagoda": ("Japanese Peace Pagoda Rumassala", ["pagoda", "rumassala"]),
    "stilt-fishermen": ("stilt fishermen Sri Lanka", ["stilt"]),
    "unawatuna": ("Unawatuna beach", ["unawatuna"]),
    # Thaïlande
    "th-hero": ("Railay beach Krabi longtail", ["railay", "krabi"]),
    "railay": ("Railay beach", ["railay"]),
    "railay-phranang": ("Phra Nang beach Railay", ["phra nang", "phranang"]),
    "railay-climbing": ("rock climbing Railay Krabi", ["climb"]),
    "railay-west": ("Railay West beach sunset", ["railay"]),
    "phi-phi": ("Ko Phi Phi viewpoint", ["phi phi", "phiphi", "phi-phi"]),
    "phi-phi-night": ("Ko Phi Phi Loh Dalum beach", ["dalum", "phi phi", "phiphi"]),
    "maya-bay": ("Maya Bay Ko Phi Phi Leh", ["maya"]),
    "bamboo-island": ("Bamboo Island Ko Mai Phai Phi Phi", ["bamboo", "mai phai"]),
    "koh-lanta": ("Ko Lanta beach", ["lanta"]),
    "emerald-cave": ("Emerald Cave Ko Muk", ["emerald", "morakot", "muk", "mook"]),
    "lanta-old-town": ("Ko Lanta old town", ["lanta"]),
    "lanta-dive": ("manta ray Thailand Andaman diving", ["manta"]),
    "cheow-lan": ("Cheow Lan Lake Khao Sok", ["cheow", "chiao lan", "ratchaprapha", "khao sok"]),
    "khao-sok": ("Khao Sok National Park rainforest", ["khao sok"]),
    "sok-river": ("Sok river Khao Sok", ["sok"]),
    "grand-palace": ("Grand Palace Bangkok Wat Phra Kaew", ["grand palace", "phra kaew"]),
    "wat-pho": ("Wat Pho Bangkok reclining Buddha", ["wat pho", "reclining"]),
    "wat-arun": ("Wat Arun Bangkok", ["wat arun"]),
    "chinatown-bkk": ("Yaowarat Road Bangkok Chinatown night", ["yaowarat", "chinatown"]),
    "muay-thai": ("Muay Thai fight Bangkok stadium", ["muay", "boxing", "rajadamnern", "lumpinee"]),
    "chatuchak": ("Chatuchak weekend market", ["chatuchak", "jatujak"]),
    "ayutthaya-head": ("Buddha head tree roots Wat Mahathat Ayutthaya", ["mahathat", "ayutthaya"]),
    "chaiwatthanaram": ("Wat Chaiwatthanaram Ayutthaya", ["chaiwatthanaram"]),
    "th-sleeper": ("sleeper train Thailand berth", ["sleep", "train", "berth"]),
    "chiang-mai": ("Wat Chedi Luang Chiang Mai", ["chiang mai", "chedi luang"]),
    "doi-suthep": ("Wat Phra That Doi Suthep", ["doi suthep"]),
    "elephant-sanctuary": ("elephant nature park Chiang Mai", ["elephant"]),
    "th-cooking": ("Thai green curry", ["curry", "thai"]),
    "sticky-waterfall": ("Bua Tong sticky waterfall Chiang Mai", ["bua tong", "bua thong", "sticky", "nam phu chet si"]),
    "cm-walking-street": ("Chiang Mai Sunday walking street market", ["walking street", "chiang mai", "night market"]),
    "bo-sang": ("Bo Sang umbrella", ["bo sang", "bosang", "borsang", "umbrella"]),
    "pai": ("Pai Canyon Thailand", ["pai"]),
    "tham-lod": ("Tham Lod cave Pang Mapha", ["tham lod", "tham lot", "lod cave", "lot cave"]),
    "yun-lai": ("Pai valley mist morning Mae Hong Son", ["pai", "mist", "fog"]),
    "pai-hot-spring": ("hot spring Pai Mae Hong Son", ["hot spring", "pai"]),
    "pai-bamboo": ("Boon Ko Ku So bamboo bridge Pai", ["bamboo", "boon ko", "kho ku so"]),
    "white-temple": ("Wat Rong Khun white temple", ["rong khun", "white temple"]),
    "blue-temple": ("Wat Rong Suea Ten blue temple", ["rong suea", "rong seua", "blue temple"]),
    "baan-dam": ("Baan Dam Museum Chiang Rai black house", ["baan dam", "ban dam", "black house"]),
    "phu-chi-fa": ("Phu Chi Fa sea of mist", ["phu chi fa", "phu chee fa", "phu chi fah"]),
    "cr-clock-tower": ("Chiang Rai clock tower", ["clock tower", "chiang rai"]),
    "golden-triangle": ("Golden Triangle Mekong Sop Ruak", ["golden triangle", "sop ruak"]),
    "chiang-khong": ("Chiang Khong Mekong", ["chiang khong"]),
    "koh-jum": ("Ko Jum boat", ["ko jum"]),
    "koh-libong": ("Dugong seagrass", ["dugong"]),
    "koh-libong-2": ("Ko Libong Trang", ["libong"]),
    "koh-mook": ("Ko Muk from Ko Kradan", ["muk"]),
    "koh-kradan": ("Ko Kradan beach", ["kradan"]),
    "chiang-dao": ("Doi Chiang Dao", ["chiang dao"]),
    "chiang-dao-cave": ("Chiang Dao Cave", ["chiang dao cave"]),
    "doi-chang": ("Pha Hee Akha Village Chiangrai", ["pha hee", "doi chang"]),
    "koh-yao-noi": ("Ko Yao Noi pier", ["yao noi"]),
    "koh-yao-kayak": ("Koh Yao Noi Phang Nga Bay beach", ["yao noi"]),
    "koh-hong": ("Koh Yao Noi limestone formations Phang Nga Bay", ["yao noi", "phang nga"]),
    "ao-thalane": ("Kayaking in Ao Thalane", ["thalane"]),
    "koh-mook-2": ("Ko Muk from Ko Kradan", ["muk"]),
    "koh-lipe": ("Koh Lipe tropical lagoon", ["lipe"]),
    "koh-adang": ("Koh Adang lagoon", ["adang"]),
    "lipe-night": ("Ko Lipe beach restaurant night", ["lipe"]),
    "lipe-village": ("Ko Lipe longtail boats", ["lipe", "boot"]),
    "lipe-dive": ("Ko Lipe clownfish", ["lipe", "clownfish"]),
    "patpong": ("Patpong night market Bangkok", ["patpong"]),
    "tiger-cave": ("Wat Tham Suea Krabi", ["tham suea", "tham sua", "tiger cave"]),
    "warorot": ("Warorot Market Chiang Mai", ["warorot"]),
    "atv": ("quad bike jungle Thailand", ["quad", "atv"]),
    "enduro": ("enduro motorcycle Chiang Mai", ["enduro", "motorcycl", "dirt bike"]),
    "cabaret": ("cabaret show Thailand", ["cabaret"]),
    "muay-krabi": ("Muay Thai fight ring Thailand", ["muay"]),
    "chiang-dao-temple": ("Wat Tham Pha Plong Chiang Dao", ["pha plong"]),
    "khao-mai-kaew": ("Khao Mai Kaew cave Ko Lanta", ["mai kaew", "mai kaeo"]),
    "mangrove-lanta": ("mangrove Ko Lanta kayak", ["lanta"]),
    # Laos
    "la-hero": ("Luang Prabang Mekong", ["luang prabang"]),
    "slow-boat": ("Mekong slow boat Pakbeng Laos", ["boat", "pakbeng", "pak beng"]),
    "luang-prabang": ("Luang Prabang Wat Xieng Thong", ["luang prabang", "xieng thong"]),
    "alms": ("alms giving monks Luang Prabang", ["alms", "monk"]),
    "kuang-si": ("Kuang Si Falls", ["kuang si", "kuangsi", "kuang xi"]),
    "phousi": ("Mount Phousi Luang Prabang", ["phousi", "phou si"]),
    "nong-khiaw": ("Nong Khiaw Nam Ou", ["nong khiaw", "nam ou"]),
    "muang-ngoi": ("Muang Ngoi Laos", ["muang ngoi", "ngoi"]),
    "vang-vieng": ("Vang Vieng", ["vang vieng", "vangvieng", "vang-vieng"]),
    "thakhek": ("Khammouane Laos", ["thakhek", "tha khaek", "khammouane", "khammouan", "khammuan"]),
    "kong-lor": ("Kong Lor cave", ["kong lor", "konglor", "kong lo"]),
    "don-det": ("Don Det Si Phan Don", ["don det", "phan don", "don khone"]),
    "khone": ("Khone Phapheng Falls", ["khone"]),
    # Cambodge
    "kh-hero": ("Angkor Wat sunrise", ["angkor wat"]),
    "angkor-wat": ("Angkor Wat", ["angkor wat"]),
    "bayon": ("Bayon temple faces", ["bayon"]),
    "ta-prohm": ("Ta Prohm roots", ["ta prohm"]),
    "tonle-sap": ("Tonle Sap floating village", ["tonle sap", "kampong phluk", "chong kneas"]),
    "phnom-penh": ("Phnom Penh Royal Palace", ["phnom penh", "royal palace"]),
    "s21": ("Tuol Sleng Genocide Museum", ["tuol sleng", "s-21", "s21"]),
    "koh-rong": ("Koh Rong", ["koh rong", "rong samloem", "rong sanloem", "kaoh rung"]),
    "kampot": ("Kampot river Cambodia", ["kampot"]),
    "kep": ("Kep crab market Cambodia", ["kep"]),
    "bokor": ("Bokor mountain Cambodia", ["bokor"]),
    # Vietnam
    "vn-hero": ("Ma Pi Leng pass Ha Giang", ["ma pi leng", "ha giang", "hà giang"]),
    "can-tho": ("Cai Rang floating market Can Tho", ["cai rang", "cái răng", "can tho", "cần thơ"]),
    "saigon": ("Ho Chi Minh City skyline Saigon", ["saigon", "ho chi minh", "sài gòn"]),
    "cu-chi": ("Cu Chi tunnels", ["cu chi", "củ chi"]),
    "da-lat": ("Da Lat Vietnam", ["da lat", "dalat", "đà lạt"]),
    "hoi-an": ("Hoi An ancient town lanterns", ["hoi an", "hội an"]),
    "an-bang": ("An Bang beach Hoi An", ["an bang", "beach"]),
    "hai-van": ("Hai Van Pass", ["hai van", "hải vân"]),
    "hue": ("Hue Imperial City citadel", ["hue", "huế"]),
    "phong-nha": ("Phong Nha cave", ["phong nha", "paradise cave", "son doong"]),
    "ninh-binh": ("Tam Coc Ninh Binh", ["tam coc", "ninh binh", "ninh bình"]),
    "trang-an": ("Trang An boats", ["trang an", "tràng an"]),
    "hanoi": ("Hanoi Old Quarter", ["hanoi", "hà nội"]),
    "train-street": ("Hanoi train street", ["train"]),
    "ha-giang": ("Đồng Văn Hà Giang karst plateau", ["giang", "dong van", "đồng văn", "ma pi leng", "mã pí lèng", "quan ba"]),
    "lan-ha": ("Lan Ha Bay Cat Ba", ["lan ha", "cat ba", "cát bà"]),
    "sapa": ("Sapa rice terraces", ["sapa", "sa pa"]),
    "ban-gioc": ("Ban Gioc waterfall", ["ban gioc", "bản giốc"]),
    # Indonésie
    "id-hero": ("Kelingking beach Nusa Penida", ["kelingking", "nusa penida"]),
    "ubud": ("Tegallalang rice terrace Ubud", ["tegallalang", "ubud"]),
    "sidemen": ("Sidemen Bali rice", ["sidemen"]),
    "amed": ("Amed Bali", ["amed"]),
    "uluwatu": ("Uluwatu temple cliff", ["uluwatu"]),
    "nusa-penida": ("Kelingking Nusa Penida", ["kelingking", "nusa penida"]),
    "manta": ("manta ray Nusa Penida", ["manta"]),
    "gili": ("Gili Air beach", ["gili"]),
    "gili-turtle": ("green sea turtle Gili", ["turtle"]),
    "rinjani": ("Mount Rinjani Segara Anak", ["rinjani", "segara anak"]),
    "komodo": ("Komodo dragon Komodo island", ["komodo"]),
    "padar": ("Padar island", ["padar"]),
    "labuan-bajo": ("Labuan Bajo harbour", ["labuan bajo"]),
    "ijen": ("Ijen crater", ["ijen"]),
    "bromo": ("Mount Bromo sunrise", ["bromo"]),
    "borobudur": ("Borobudur", ["borobudur"]),
    "prambanan": ("Prambanan temple", ["prambanan"]),
    # Philippines
    "el-nido": ("El Nido Palawan", ["el nido"]),
    "coron": ("Coron Palawan Kayangan", ["coron", "kayangan"]),
    "bohol": ("Chocolate Hills Bohol", ["chocolate hills", "bohol"]),
    "siargao": ("Siargao", ["siargao"]),
}

# Photos écartées à la main (hors sujet)
EXCLUDE = re.compile(r"(sunbird|UXO|Sports Complex|Silkworms|Montage of|Hà Giang City|Trần Phú|Quang Trung|tp\. Hà Giang|Resort)", re.I)

BAD = re.compile(r"(map|logo|flag|coat of arms|diagram|plan\b|svg|stamp|banknote|coin|poster|signage|\bsign\b|ticket|chart|locator)", re.I)


def api(params):
    params = {**params, "format": "json"}
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(6):
        try:
            time.sleep(1.2)
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as e:  # noqa: BLE001
            time.sleep(8 * (attempt + 1))
            err = e
    print("  ! échec", params.get("gsrsearch"), err, file=sys.stderr)
    return {}


def search(q, limit=30):
    data = api({
        "action": "query",
        "generator": "search",
        "gsrnamespace": 6,
        "gsrlimit": limit,
        "gsrsearch": q + " filetype:bitmap",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": 1280,
        "iiextmetadatafilter": "Artist|LicenseShortName",
    })
    pages = list((data.get("query") or {}).get("pages", {}).values())
    pages.sort(key=lambda p: p.get("index", 999))
    return pages


def clean(html):
    return re.sub(r"<[^>]+>", "", html or "").strip()[:80]


def pick(pages, must, seen, minw=1400, ratio=1.2):
    out = []
    for p in pages:
        title = p.get("title", "")
        ii = (p.get("imageinfo") or [{}])[0]
        if ii.get("mime") != "image/jpeg":
            continue
        w, h = ii.get("width", 0), ii.get("height", 1)
        if w < minw or w / h < ratio or w / h > 2.6:
            continue
        if BAD.search(title) or EXCLUDE.search(title):
            continue
        low = title.lower()
        if must and not any(m in low for m in must):
            continue
        if title in seen:
            continue
        meta = ii.get("extmetadata", {})
        out.append({
            "src": ii.get("thumburl", "").split("?")[0],
            "page": ii.get("descriptionurl"),
            "title": title.replace("File:", "").rsplit(".", 1)[0],
            "author": clean(meta.get("Artist", {}).get("value")),
            "license": clean(meta.get("LicenseShortName", {}).get("value")),
        })
        seen.add(title)
    return out


def fetch(key):
    q, must = PLACES[key]
    seen = set()
    imgs = []
    # 1) photos labellisées "Quality images"  2) recherche générale
    for query in (q + " incategory:Quality_images", q):
        imgs += pick(search(query), must, seen)
        if len(imgs) >= PER_PLACE:
            break
    if len(imgs) < 2:  # critères assouplis pour les lieux peu photographiés
        imgs += pick(search(q, 50), must, seen, minw=1000, ratio=1.05)
    return key, imgs[:PER_PLACE]


def main():
    root = Path(__file__).resolve().parent.parent
    out = root / "src" / "data" / "images.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    # Reprend les résultats existants : ne recherche que les lieux vides
    # (passer --all pour tout refaire).
    result = {}
    if out.exists() and "--all" not in sys.argv:
        t = out.read_text(encoding="utf-8")
        result = json.loads(t[t.index("{"):t.rindex("}") + 1])
        result = {k: [i for i in v if not EXCLUDE.search(i["title"])] for k, v in result.items()}
    # D'abord les lieux jamais cherchés, puis ceux qui ont moins de 2 photos
    todo = [k for k in PLACES if k not in result] + [k for k in PLACES if k in result and len(result[k]) < 2]

    def save():
        ordered = {k: result.get(k, []) for k in PLACES}
        out.write_text(json.dumps(ordered, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    for key in todo:
        key, imgs = fetch(key)
        if len(imgs) >= len(result.get(key, [])):
            result[key] = imgs
        print(f"{key:20s} {len(imgs)}", flush=True)
        save()  # au fil de l'eau : on peut interrompre et reprendre
    save()
    result = {k: result.get(k, []) for k in PLACES}
    missing = [k for k, v in result.items() if not v]
    print("\nmanquants :", missing or "aucun")


if __name__ == "__main__":
    main()
