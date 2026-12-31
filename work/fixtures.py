from pathlib import Path
import zipfile,hashlib,json,os,sys
out=Path('fixtures')
out.mkdir(exist_ok=True)
def verify(path):
 with zipfile.ZipFile(path) as z:
  assert not z.testzip()
  data=json.loads(z.read('manifest.json'))
  for x in data:
   assert hashlib.sha256(z.read(x['path'])).hexdigest()==x['sha256']
  print(path,len(data),'checksums OK')
verify('demo.zip')
if len(sys.argv)>1:
 verify('rescue.zip')
 with zipfile.ZipFile('rescue.zip') as z:
  assert z.read('00001/失落.jfif')==b'missing'
  assert z.read('00001/失落.jfif.json')==b'{}'
  assert z.read('00002/a.mp4')==b'x'*1400000
  assert z.read('00003/evil.jpg')==b'no traversal'
  print('Original bytes OK')
 sys.exit()
target=out/'dest';target.mkdir(exist_ok=True)
(target/'renamed.heic').write_bytes(b'aaa')
(target/'x.jpg').write_bytes(b'something else')
(target/'q.png').write_bytes(b'')
(target/'normal.txt').write_bytes(b'h')
with zipfile.ZipFile(out/'takeout-001.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p,data in [('A/file.heic',b'aaa'),('album/copy.jpg',b'aaa'),('x.jpg',b'not same'),('失落.jfif',b'missing'),('a.mp4',b'x'*1400000),('nested/evil.jpg',b'no traversal'),('ab.jpg',b''),('xx.html',b'h')]:z.writestr(p,data)
with zipfile.ZipFile(out/'takeout-003.zip','w') as z:
 z.writestr('失落.jfif.json',b'{}');z.writestr('corrupt.png',b'damaged-data')
p=out/'takeout-003.zip';p.write_bytes(p.read_bytes().replace(b'damaged-data',b'invalid-data'))
(out/'broken.zip').write_bytes(b'oops')
with zipfile.ZipFile(out/'large.zip','w',zipfile.ZIP_DEFLATED,compresslevel=1) as z:
 with z.open('large.mp4','w',force_zip64=True) as w:
  for i in range(258):w.write(b'e'*1048576)
 for i in range(64):z.writestr('num'+str(i)+'.jpg',str(i))
