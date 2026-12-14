from pathlib import Path
import sys
s=(Path(__file__).resolve().parent/'proof.py').read_text(encoding='utf-8-sig')
exec(s.replace("N=84 if cc=='t' else 42","N=65 if cc=='z' else 42").replace("('writing-'+a+'.pdf')","('reading-writing.pdf' if cc=='z' else 'transfer-practice.pdf')"))
