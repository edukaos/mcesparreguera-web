# Pasa el diseño del prototipo (concepto/prototipo/index.html) a la web Showroom del repo:
# estilos.css (entero) y plantilla.html (el HTML de la página, con los datos reales en {{...}}).
# El JavaScript NO se copia: showroom/app.js está adaptado a los datos reales y hay que portar sus cambios a mano.
# Uso: python3 tools/sincronizar-showroom.py <prototipo/index.html> <repo/showroom>
import re, sys
proto, dest = sys.argv[1], sys.argv[2]
src = open(proto, encoding="utf-8").read()
css = re.search(r"<style>\n?(.*?)</style>", src, re.S).group(1)
css = re.sub(r"url\(img/hero-[\w-]+\.webp\)", "var(--cbg,none)", css)  # fondo del club: foto real de un coche (app.js)
css = css.replace("Manrope,Inter,system-ui,sans-serif", "Manrope,system-ui,sans-serif").replace("Manrope,Inter,sans-serif", "Manrope,system-ui,sans-serif").replace("Inter", "Manrope")
old = open(f"{dest}/estilos.css", encoding="utf-8").read()
fuentes = "\n".join(old.split("\n")[:2])
extra = old[old.index("/* añadidos de la versión funcional */"):]
open(f"{dest}/estilos.css", "w", encoding="utf-8").write(fuentes + "\n" + css.rstrip("\n") + "\n\n" + extra)

s = src[src.index("<body>") + 6:src.index("<script>")].strip("\n") + "\n"
def rep(a, b, todas=False):
    global s
    if a not in s:
        print("AVISO: no encontrado ->", a[:90]); return
    s = s.replace(a, b) if todas else s.replace(a, b, 1)
if 'href="#visita" class="hide">' in s: s = re.sub(r'\s*<a href="#propuestas">Propuestas</a>', '', s, count=1)
else: rep('<a href="#propuestas">Propuestas</a>', '<a href="#visita">Visítanos</a>')
rep('<input type="range" id="pmax" min="7000" max="34000" step="500" value="34000">', '<input type="range" id="pmax" min="0" max="100000" step="500" value="100000">')
rep('<section class="band show" id="giro">', '<section class="band show" id="giro" hidden>')
s = re.sub(r'<p style="opacity:\.85">Montado solo con las fotos de siempre de Drive\.[^<]*</p>', '<p style="opacity:.85">Arrastra a los lados para darle la vuelta, o déjalo girar solo.</p>', s)
rep('<section class="band fit" id="cabe">', '<section class="band fit" id="cabe" hidden>')
s = s.replace("Litros aproximados de cada modelo", "Litros de maletero de cada coche")
s = re.sub(r'<select id="npres">.*?</select>', '<select id="npres"></select>', s, flags=re.S)
s = re.sub(r'<select id="ntipo">.*?</select>', '<select id="ntipo"></select>', s, flags=re.S)
s = re.sub(r'(<div class="ctypes" id="ctypes">).*?(</div>)', r'\1\2', s, flags=re.S)
s = re.sub(r'<p class="ok2" id="nthanks" hidden>.*?</p>', '<p class="ok2" id="nthanks" hidden aria-live="polite"></p>', s, flags=re.S)
# vista de propuestas -> privacidad
a = s.index('<main id="vPro" hidden>'); b = s.index('</main>', a) + 7
s = s[:a] + '<main id="vPriv" hidden><section class="band priv"><div class="wrap" id="privtxt"></div></section></main>' + s[b:]
# favoritos: el correo es para avisar; los favoritos se quedan en el navegador
s = re.sub(r'(<dialog id="fdlg".*?<p class="mut">).*?(</p>)', r'\1Tus favoritos se quedan guardados en este móvil u ordenador. Si nos dejas tu correo, te avisamos si alguno baja de precio o se reserva. Sin contraseña.\2', s, count=1, flags=re.S)
rep('<label class="ck"><input type="checkbox" id="fok"> <span>Quiero recibir coches nuevos y novedades de Multiservice Car. Puedo darme de baja cuando quiera. <a href="#propuestas">Política de privacidad</a></span></label>',
    '<label class="ck"><input type="checkbox" id="fok1" required> <span>Acepto que me escribáis sobre mis coches favoritos. <a href="#privacidad">Política de privacidad</a></span></label>\n      <label class="ck"><input type="checkbox" id="fok"> <span>También quiero recibir coches nuevos y novedades de Multiservice Car. Puedo darme de baja cuando quiera.</span></label>')
rep('<p class="note">Prototipo: aquí no se guarda ningún correo.</p>', '<p class="note" id="fmsg" aria-live="polite"></p>')
rep('<label class="ck"><input type="checkbox" required> <span>Acepto que me escribáis sobre este coche.', '<label class="ck"><input type="checkbox" id="aok" required> <span>Acepto que me escribáis sobre este coche.')
rep('<label class="ck"><input type="checkbox"> <span>También quiero recibir coches nuevos y novedades.</span></label>', '<label class="ck"><input type="checkbox" id="anov"> <span>También quiero recibir coches nuevos y novedades.</span></label>')
rep('<p class="note">Prototipo: aquí no se guarda ningún correo.</p>', '<p class="note" id="amsg" aria-live="polite"></p>')
# pie
rep('<p class="mut">Horario: por confirmar</p>', '{{HORARIO_PIE}}')
s = re.sub(r'<span><a href="#propuestas">Privacidad</a>.*?</span>', '<span><a href="#privacidad">Privacidad y cookies</a></span>', s, flags=re.S)
s = re.sub(r'<span>Prototipo de concepto\.[^<]*</span>', '<span>Versión de prueba</span>', s)
s = re.sub(r'©\s*20\d\d', '© {{ANIO}}', s)
s = re.sub(r'https://www\.google\.com/maps/dir/\?api=1&amp;destination=[^"]*', '{{MAPS}}', s)
s = s.replace('href="#propuestas"', 'href="#privacidad"')
s = re.sub(r'\s*\(Prototipo[^)]*\)', '', s)
s = re.sub(r'\s*<main id="vCf".*?</main>', '', s, flags=re.S)
s = re.sub(r'\s*<div class="palx".*?</div>', '', s, flags=re.S)  # selector de colores: solo en el prototipo  # página de prueba del carrusel: solo en el prototipo
# datos del negocio
for a, b in [("Multiservice Car", "{{NOMBRE}}"), ("Carrer Enclusa, 169", "{{DIRECCION}}"), ("08292", "{{CP}}"), ("624 00 20 94", "{{TELF}}"),
             ("+34624002094", "+34{{TEL}}"), ("https://www.instagram.com/mcesparreguera/", "https://www.instagram.com/{{IG}}/"), ("@mcesparreguera", "@{{IG}}"), ("34624002094", "{{WA}}")]:
    s = s.replace(a, b)
# casilla trampa contra robots en cada formulario
for fid in ["nform", "fform", "aform", "fnews"]:
    s = re.sub(r'(<form id="%s"[^>]*>)' % fid, r'\1<input type="text" name="web" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">', s)
for resto in ["Prototipo", "propuestas", "624", "Enclusa"]:
    if resto in s: print("AVISO: queda", resto)

plant = open(f"{dest}/plantilla.html", encoding="utf-8").read()
cab = plant[:plant.index("<body>") + 7]
pie = plant[plant.index("<script>window.MC"):]
open(f"{dest}/plantilla.html", "w", encoding="utf-8").write(cab + s + "\n" + pie)
print("Listo:", len(s), "caracteres de HTML")
