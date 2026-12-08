import { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import * as Y from 'yjs';
import { socket } from '../socket';

export default function CodeEditor({ roomId, language, initialCode, onCodeChange }) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const ydocRef = useRef(null);
  const ytextRef = useRef(null);
  const isApplyingRemoteRef = useRef(false);
  const initializedSnapshotRef = useRef(false);

  useEffect(() => {
    const ydoc = new Y.Doc();
    const ytext = ydoc.getText('monaco');
    ydocRef.current = ydoc;
    ytextRef.current = ytext;
    initializedSnapshotRef.current = false;

    const handleYjsUpdate = (update) => {
      if (!update) return;
      isApplyingRemoteRef.current = true;
      Y.applyUpdate(ydoc, new Uint8Array(update), 'remote');

      const editor = editorRef.current;
      if (editor) {
        const currentText = editor.getValue();
        const nextText = ytext.toString();
        if (currentText !== nextText) {
          const position = editor.getPosition();
          editor.setValue(nextText);
          if (position) {
            editor.setPosition(position);
          }
        }
      }
      onCodeChange(ytext.toString());
      isApplyingRemoteRef.current = false;
    };

    socket.on('yjs-update', handleYjsUpdate);

    return () => {
      socket.off('yjs-update', handleYjsUpdate);
      ydoc.destroy();
    };
  }, [roomId, onCodeChange]);

  // Seed initial code snapshot once when the room loads and Yjs doc is empty
  useEffect(() => {
    if (
      !initializedSnapshotRef.current &&
      typeof initialCode === 'string' &&
      ytextRef.current &&
      ytextRef.current.length === 0
    ) {
      initializedSnapshotRef.current = true;
      isApplyingRemoteRef.current = true;
      ytextRef.current.insert(0, initialCode);
      if (editorRef.current && editorRef.current.getValue() !== initialCode) {
        editorRef.current.setValue(initialCode);
      }
      onCodeChange(initialCode);
      isApplyingRemoteRef.current = false;
    }
  }, [initialCode, onCodeChange]);

  const handleEditorMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    const currentYText = ytextRef.current?.toString() || '';
    if (currentYText && editor.getValue() !== currentYText) {
      editor.setValue(currentYText);
    }
  };

  const handleEditorChange = (value) => {
    if (isApplyingRemoteRef.current) return;
    const nextValue = value ?? '';
    const ydoc = ydocRef.current;
    const ytext = ytextRef.current;

    if (ydoc && ytext) {
      const prevValue = ytext.toString();
      if (prevValue !== nextValue) {
        ydoc.transact(() => {
          ytext.delete(0, ytext.length);
          ytext.insert(0, nextValue);
        }, 'local');

        const fullUpdate = Array.from(Y.encodeStateAsUpdate(ydoc));
        socket.emit('yjs-update', { roomId, update: fullUpdate });
      }
    }

    onCodeChange(nextValue);
  };

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        language={language === 'python' ? 'python' : 'javascript'}
        theme="vs-dark"
        defaultValue={initialCode || '// Start coding collaboratively...\nconsole.log("Hello SyncDebug!");'}
        onMount={handleEditorMount}
        onChange={handleEditorChange}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          automaticLayout: true,
          scrollBeyondLastLine: false,
          tabSize: 2
        }}
      />
    </div>
  );
}