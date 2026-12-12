"""Generate the overlapping cards mark for the browser and Windows launcher."""
from pathlib import Path
from PIL import Image, ImageDraw

APP = Path(__file__).resolve().parents[1]
INK, PAPER, CORAL = "#172b51", "#fff9ec", "#ff8669"
LEAVES = [(22,14.4,3.55),(18.6,19.1,3.35),(25.4,19.1,3.35)]
STEM = [(21,17),(23,17),(23,21),(24.5,24),(19.5,24),(21,21)]


def generate():
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">']
    size = 32
    icon = Image.new("RGBA",(40*size,40*size))
    for angle, x, fill in [(-18,5,CORAL),(10,12,PAPER)]:
        layer = Image.new("RGBA",icon.size)
        draw = ImageDraw.Draw(layer)
        svg.append(f'<g transform="rotate({angle} {x+10} 20)">')
        svg.append(f'<rect x="{x}" y="6" width="20" height="28" rx="3.6" fill="{fill}" stroke="{INK}" stroke-width="1.5"/>')
        draw.rounded_rectangle((x*size-24,6*size-24,(x+20)*size+24,34*size+24),
                               radius=4.35*size,fill=fill,outline=INK,width=48)
        if fill==PAPER:
            for cx,cy,r in LEAVES:
                svg.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{INK}"/>')
                draw.ellipse(((cx-r)*size,(cy-r)*size,(cx+r)*size,(cy+r)*size),fill=INK)
            points=" ".join(f"{a},{b}" for a,b in STEM)
            svg.append(f'<polygon points="{points}" fill="{INK}"/>')
            draw.polygon([(a*size,b*size) for a,b in STEM],fill=INK)
            svg.append(f'<path d="M26 30h3" stroke="{CORAL}" stroke-width="1.8"/>')
            draw.line((26*size,30*size,29*size,30*size), fill=CORAL,width=58)
        svg.append("</g>")
        icon.alpha_composite(layer.rotate(-angle,center=((x+10)*size,20*size)))
    svg.append("</svg>")
    (APP/"src/bela/interfaces/web/favicon.svg").write_text("\n".join(svg)+"\n",encoding="utf-8")
    icon = icon.resize((256,256), Image.Resampling.LANCZOS)
    icon.save(APP / "assets/bela-lab.png")
    icon.save(APP / "assets/bela-lab.ico", sizes=[(n,n) for n in (16,24,32,48,64,128,256)])


if __name__ == "__main__":
    generate()
