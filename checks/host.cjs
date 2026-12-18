'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vscode = require('vscode');
const crypto = require('node:crypto');
exports.run = async function () {
  const ext = vscode.extensions.getExtension('humanorigin.humanorigin-vscode');
  assert.ok(ext);
  assert.equal(ext.packageJSON.version, '0.1.6');
  assert.ok(ext.extensionPath.includes('ho-exts-'));
  for(let i=0;!ext.isActive && i<100;i++) await new Promise(r=>setTimeout(r,200));
  assert.ok(ext.isActive, 'startup activation');
  const src = file => require(path.join(ext.extensionPath,'src',file));
  assert.equal(src('extension.js')._etatBarre(), 'OFF');
  assert.match(vscode.env.language, /^en/i);
  assert.match(src('extension.js').CONSENTEMENT, /indistinguishable/);
  const en = JSON.parse(fs.readFileSync(path.join(ext.extensionPath,'package.nls.json'),'utf8'));
  const fr = JSON.parse(fs.readFileSync(path.join(ext.extensionPath,'package.nls.fr.json'),'utf8'));
  assert.equal(ext.packageJSON.contributes.commands.length,4);
  for(const entry of ext.packageJSON.contributes.commands){
    const key=entry.command+'.title';
    const title=typeof entry.title==='string'?entry.title:entry.title.value;
    assert.equal(title,en[key]);
    assert.ok(title.startsWith('HumanOrigin: ') && fr[key].startsWith('HumanOrigin : '));
  }
  console.log('ENGLISH_UI_AND_CONSENT_OK');
  const list = await vscode.commands.getCommands(true);
  for(const name of ['consentir','cloturer','etat','retrouver']) assert.ok(list.includes('humanorigin.'+name));
  console.log('VSIX activation OK',vscode.version,process.arch);
  const target=path.join(process.env.HO_EXAMPLE,'fictional-folder','invitation.txt');
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,'Monday');
  const doc=await vscode.workspace.openTextDocument(vscode.Uri.file(target));
  const editor=await vscode.window.showTextDocument(doc);
  // Exercise the packaged observer using editor events, with synthetic consent.
  // No UI clicks or customer files are part of this test.
  const observer=src('observateur.js').creerObservateur(vscode,fs);
  const consent={document:{uri:doc.uri.toString(),fsPath:target,fileName:path.basename(target)}, phrase_affichee:src('extension.js').CONSENTEMENT};
  assert.equal(observer.consentir({...consent,accepte:false}).arme,false);
  assert.ok(observer.consentir({...consent,accepte:true}).arme);
  assert.ok(await editor.edit(edit=>edit.insert(new vscode.Position(0,6),' 09:00')));
  assert.ok(await doc.save());
  await new Promise(r=>setTimeout(r,300));
  const end=observer.cloturer(doc);
  assert.ok(end.ok);
  const record=await src('record.js').construire(end.instantane);
  assert.ok(record.event_count>=2);
  assert.ok(record.signature.signature_b64);
  assert.equal(record.artifact.filename,'invitation.txt');
  assert.equal(record.artifact.sha256,crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex'));
  assert.ok(!JSON.stringify(record).includes('fictional-folder'));
  fs.writeFileSync(path.join(process.env.HO_EXAMPLE,'record.json'),JSON.stringify(record),{flag:'wx'});
  console.log('OBSERVATION_OK',record.event_count);
};
