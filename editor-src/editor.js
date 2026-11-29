import {basicSetup} from 'codemirror';
import {EditorView,keymap} from '@codemirror/view';
import {EditorState,Compartment,Transaction} from '@codemirror/state';
import {StreamLanguage,syntaxHighlighting,HighlightStyle,foldService,foldAll,unfoldAll} from '@codemirror/language';
import {undo,redo,undoDepth,redoDepth,indentWithTab} from '@codemirror/commands';
import {openSearchPanel} from '@codemirror/search';
import {tags} from '@lezer/highlight';
const keyword=/^(?:DEF|END|DEFDAT|ENDDAT|DEFFCT|ENDFCT|DECL|INT|REAL|BOOL|FRAME|IF|THEN|ELSE|ENDIF|WAIT|SEC|HALT|PTP|LIN|CIRC|GLOBAL|RETURN|FOR|ENDFOR|WHILE|ENDWHILE|CALL|RUN|JMP|LBL|PAUSE|PROGRAM|ROUTINE|BEGIN|VAR|INTEGER|STRING|CONST|TYPE)$/i;
function grammar(language){if(language==='text'||language==='binary')return[];return StreamLanguage.define({token(stream){
 if(stream.eatSpace())return null;
 if(language==='krl'&&stream.match(';')||language==='tp'&&stream.match('!')||language==='karel'&&stream.match('--')){stream.skipToEnd();return'comment';}
 if(stream.match(/^["']/)){const q=stream.current().at(-1);while(!stream.eol()){if(stream.next()===q){if(stream.peek()===q){stream.next();continue;}break;}}return'string';}
 if(stream.match(/^\$[A-Z_][\w$]*/i))return'variableName';
 if(stream.match(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)/))return'number';
 if(stream.match(/^[A-Z_][\w$]*/i)){const word=stream.current();if(keyword.test(word))return'keyword';if(/^(ON|OFF|TRUE|FALSE)$/i.test(word))return'atom';if(/^(DI|DO|RI|RO|UI|UO|GI|GO|R|PR|SR)$/i.test(word)&&stream.peek()==='[')return'variableName';return null;}
 stream.next();return null;
 },tokenTable:{variableName:tags.variableName}});}
const folds=foldService.of((state,start)=>{
 const first=state.doc.lineAt(start),text=first.text;
 let endTest;
 if(/^\s*\/(?:MN|POS|ATTR|APPL)\b/i.test(text))endTest=t=>/^\s*\/[A-Z]+\b/i.test(t);
 else if(/^\s*P\[\d+[^\]]*\]\s*\{/i.test(text))endTest=t=>/^\s*\}\s*;/.test(t);
 else if(/^\s*(?:GLOBAL\s+)?(?:DEF|DEFFCT|DEFDAT)\b/i.test(text))endTest=t=>/^\s*(?:END|ENDFCT|ENDDAT)\b/i.test(t);
 else return null;
 for(let n=first.number+1;n<=state.doc.lines;n++){const line=state.doc.line(n);if(endTest(line.text)){const section=/^\s*\//.test(text);const to=section?line.from-1:line.to;return to>first.to?{from:first.to,to}:null;}}
 return null;
});
const colors=syntaxHighlighting(HighlightStyle.define([{tag:tags.keyword,color:'var(--accent)',fontWeight:'600'},{tag:tags.comment,color:'var(--muted)',fontStyle:'italic'},{tag:tags.string,color:'var(--add)'},{tag:tags.number,color:'var(--add)'},{tag:tags.variableName,color:'var(--editor-variable, #91bfff)'},{tag:tags.atom,color:'var(--accent)'}]));
export function bindRobotEditor(textarea,options={}){
 const parent=textarea.parentElement,host=document.createElement('div');host.className='rich-editor';parent.append(host);textarea.hidden=true;parent.querySelector('pre').hidden=true;
 const languages=new Compartment(),readonly=new Compartment(),states=new Map();let current='',muted=false;
 let view;
 const extensions=[basicSetup,EditorView.domEventHandlers({click(event,view){if(!(event.ctrlKey||event.metaKey))return false;const pos=view.posAtCoords({x:event.clientX,y:event.clientY});if(pos==null)return false;options.navigate?.(pos);event.preventDefault();return true;}}),keymap.of([{key:'F12',run:view=>{options.navigate?.(view.state.selection.main.head);return true;}}]),keymap.of([indentWithTab]),folds,colors,languages.of([]),readonly.of([]),EditorView.contentAttributes.of({'aria-label':'Program source editor',spellcheck:'false'}),EditorView.theme({
 '&':{height:'470px',fontSize:'13px',backgroundColor:'var(--surface)',color:'var(--text)'},'.cm-scroller':{overflow:'auto',fontFamily:'ui-monospace, SFMono-Regular, Consolas, monospace',lineHeight:'1.75'},'.cm-content':{caretColor:'var(--orange)'},'.cm-cursor':{borderLeftColor:'var(--orange)'},'.cm-gutters':{backgroundColor:'var(--raised)',color:'var(--muted)',borderRight:'1px solid var(--line)'},'.cm-activeLine,.cm-activeLineGutter':{backgroundColor:'#ff580012'},'.cm-selectionBackground,&.cm-focused .cm-selectionBackground':{backgroundColor:'#ff58003b'},'.cm-searchMatch':{backgroundColor:'#ff580036',outline:'1px solid var(--orange)'},'.cm-panels':{backgroundColor:'var(--raised)',color:'var(--text)'},'.cm-textfield':{backgroundColor:'var(--surface)',color:'var(--text)',border:'1px solid var(--line)'},'.cm-button':{background:'var(--surface)',color:'var(--text)',border:'1px solid var(--line)'},'.cm-foldPlaceholder':{backgroundColor:'var(--raised)',color:'var(--accent)',border:'1px solid var(--line)'},'&.cm-focused':{outline:'2px solid var(--orange)',outlineOffset:'-2px'},'.cm-tooltip':{backgroundColor:'var(--surface)',color:'var(--text)'}
 }),EditorView.updateListener.of(update=>{if(muted)return;if(update.docChanged)textarea.dispatchEvent(new Event('input',{bubbles:true}));if(update.selectionSet||update.docChanged)textarea.dispatchEvent(new Event('select'));})];
 const create=text=>EditorState.create({doc:text,extensions});view=new EditorView({state:create(''),parent:host});
 function setValue(text){text=String(text).replace(/\r\n|\r/g,'\n');const old=view.state.doc.toString();if(old===text)return;let a=0,b=old.length,c=text.length;while(a<b&&a<c&&old[a]===text[a])a++;while(b>a&&c>a&&old[b-1]===text[c-1]){b--;c--;}muted=true;view.dispatch({changes:{from:a,to:b,insert:text.slice(a,c)},annotations:Transaction.userEvent.of('input')});muted=false;}
 Object.defineProperty(textarea,'value',{get:()=>view.state.doc.toString(),set:setValue,configurable:true});
 Object.defineProperty(textarea,'selectionStart',{get:()=>view.state.selection.main.from,configurable:true});Object.defineProperty(textarea,'selectionEnd',{get:()=>view.state.selection.main.to,configurable:true});
 Object.defineProperty(textarea,'scrollTop',{get:()=>view.scrollDOM.scrollTop,set:n=>{view.scrollDOM.scrollTop=n;},configurable:true});
 Object.defineProperty(textarea,'disabled',{get:()=>view.state.readOnly,set:disabled=>{view.dispatch({effects:readonly.reconfigure([EditorState.readOnly.of(!!disabled),EditorView.editable.of(!disabled)])});},configurable:true});
 textarea.focus=()=>view.focus();textarea.setSelectionRange=(from,to)=>{view.dispatch({selection:{anchor:Math.min(from,view.state.doc.length),head:Math.min(to,view.state.doc.length)},scrollIntoView:true});};
 textarea.setRangeText=(text,from,to)=>{view.dispatch({changes:{from,to,insert:text},selection:{anchor:from+text.length},annotations:Transaction.userEvent.of('input')});};
 return {
 setContext(key,language,text){muted=true;if(current!==key){if(current)states.set(current,view.state);view.setState(states.get(key)||create(text));current=key;}view.dispatch({effects:languages.reconfigure(grammar(language))});muted=false;setValue(text);},
 clear(){states.clear();current='';muted=true;view.setState(create(''));muted=false;},
 canUndo:()=>undoDepth(view.state)>0,canRedo:()=>redoDepth(view.state)>0,undo:()=>undo(view),redo:()=>redo(view),search:()=>openSearchPanel(view),foldAll:()=>foldAll(view),unfoldAll:()=>unfoldAll(view),refresh:()=>view.requestMeasure()
 };
}
