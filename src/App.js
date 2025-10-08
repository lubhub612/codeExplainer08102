// src/App.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import languageDetector from './services/languageDetection'
import './styles/App.css';
import './styles/CodeOutput.css';



export const CodeInput = ({ code, onCodeChange, onExplain, isLoading }) => {
  const [language, setLanguage] = useState('auto');
  const [detectedLanguage, setDetectedLanguage] = useState('auto');
  const [filename, setFilename] = useState('');
  const [lineCount, setLineCount] = useState(1);
  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const lines = code.split('\n');
    const count = lines.length > 0 ? lines.length : 1;
    setLineCount(count);

    // Auto-detect language when code changes
    if (code.trim()) {
      const detected = languageDetector.detectLanguage(code, filename);
      setDetectedLanguage(detected);
      
      // Only auto-switch if language is set to auto-detect
      if (language === 'auto') {
        setLanguage(detected);
      }
    } else {
      setDetectedLanguage('auto');
      if (language !== 'auto') {
        setLanguage('auto');
      }
    }
  }, [code, filename, language]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onExplain(code);
  };

  const handleClear = () => {
    onCodeChange('');
    setFilename('');
    setDetectedLanguage('auto');
    setLanguage('auto');
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newCode = code.substring(0, start) + '  ' + code.substring(end);
      onCodeChange(newCode);
      
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
  };

  const handleScroll = (e) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.target.scrollTop;
    }
  };

  const handleTextareaClick = () => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFilename(file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const fileContent = event.target.result;
      onCodeChange(fileContent);
    };
    reader.readAsText(file);
    
    // Reset file input
    e.target.value = '';
  };

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    // If user manually selects a language, we respect that choice
  };

  const handlePaste = (e) => {
    // Extract filename from clipboard if possible (for advanced use cases)
    setTimeout(() => {
      // Language will be auto-detected in the useEffect
    }, 0);
  };

  const getDisplayLanguage = () => {
    if (language === 'auto' && detectedLanguage !== 'auto') {
      return languageDetector.getLanguageInfo(detectedLanguage);
    }
    return languageDetector.getLanguageInfo(language);
  };

  const lines = Array.from({ length: lineCount }, (_, i) => i + 1);
  const displayLangInfo = getDisplayLanguage();

  return (
    <div className="code-input-container">
      <form onSubmit={handleSubmit} className="code-form">
        <div className="form-header">
          <h2>Enter Your Code</h2>
          <div className="button-group">
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              <span>📁</span>
              Upload File
            </button>
            <button 
              type="button" 
              onClick={handleClear}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              <span>🗑️</span>
              Clear
            </button>
            <button 
              type="submit" 
              disabled={isLoading || !code.trim()}
              className="btn btn-primary"
            >
              {isLoading ? (
                <>
                  <span className="loading-dots">⚡</span>
                  Explaining...
                </>
              ) : (
                <>
                  <span>🤖</span>
                  Explain Code
                </>
              )}
            </button>
          </div>
        </div>
        
        <div className="code-editor-container">
          <div className="editor-header">
            <div className="language-selector">
              <select 
                value={language} 
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="language-dropdown"
                disabled={isLoading}
              >
                <option value="auto">🔍 Auto-detect</option>
                <option value="javascript">🟨 JavaScript</option>
                <option value="python">🐍 Python</option>
                <option value="java">☕ Java</option>
                <option value="cpp">⚙️ C++</option>
                <option value="html">🌐 HTML</option>
                <option value="css">🎨 CSS</option>
                <option value="php">🐘 PHP</option>
                <option value="ruby">💎 Ruby</option>
                <option value="go">🐹 Go</option>
                <option value="rust">🦀 Rust</option>
              </select>
            </div>
            
            <div className="detection-info">
              {detectedLanguage !== 'auto' && language === 'auto' && (
                <span className="detected-badge">
                  🔍 Detected: {languageDetector.getLanguageInfo(detectedLanguage).name}
                </span>
              )}
              {filename && (
                <span className="filename-badge">
                  📄 {filename}
                </span>
              )}
            </div>
          </div>
          
          <div className="code-editor-wrapper">
            <div 
              ref={lineNumbersRef}
              className="line-numbers"
              onClick={handleTextareaClick}
            >
              {lines.map(line => (
                <div 
                  key={line} 
                  className="line-number"
                  data-line={line}
                >
                  {line}
                </div>
              ))}
            </div>
            
            <textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => onCodeChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onScroll={handleScroll}
              onClick={handleTextareaClick}
              onPaste={handlePaste}
              placeholder={`// Paste your code here or upload a file...\n// Language: ${displayLangInfo.name}\n// Supported: JavaScript, Python, Java, C++, HTML, CSS, PHP, Ruby, Go, Rust`}
              className="code-textarea"
              rows={15}
              disabled={isLoading}
              spellCheck="false"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
            />
          </div>
        </div>
        
        <div className="form-footer">
          <div className="stats">
            <div className="stat">
              <span>📊</span>
              <span>{lineCount} line{lineCount !== 1 ? 's' : ''}</span>
            </div>
            <div className="stat">
              <span>📝</span>
              <span>{code.length} characters</span>
            </div>
            <div className="stat">
              <span>{displayLangInfo.icon}</span>
              <span>{displayLangInfo.name}</span>
            </div>
            {code.trim() && (
              <div className="stat">
                <span>⚡</span>
                <span>{code.split('\n').filter(line => line.trim()).length} code lines</span>
              </div>
            )}
          </div>
          <span className="hint">
            💡 Tip: Upload a file or paste code. Language auto-detection works with file extensions and code patterns.
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileUpload}
          accept=".js,.jsx,.py,.java,.cpp,.cc,.cxx,.h,.hpp,.html,.htm,.css,.php,.rb,.go,.rs,.txt"
          style={{ display: 'none' }}
        />
      </form>
    </div>
  );
};

export const CodeExplanation = ({ explanations }) => {
  const [expandedAll, setExpandedAll] = useState(true);
  const [showOnlyCode, setShowOnlyCode] = useState(false);

  const toggleAllExplanations = () => {
    setExpandedAll(!expandedAll);
  };

  const toggleCodeOnly = () => {
    setShowOnlyCode(!showOnlyCode);
  };

  const nonEmptyLines = explanations.filter(item => item.code.trim() !== '');
  const totalLines = explanations.length;
  const codeLines = nonEmptyLines.length;
  const emptyLines = totalLines - codeLines;

  return (
    <div className="code-explanation-container">
      <div className="explanation-header">
        <div className="header-main">
          <h2>Line-by-Line Explanation</h2>
          <span className="total-lines">
            {totalLines} line{totalLines !== 1 ? 's' : ''} • {codeLines} code • {emptyLines} empty
          </span>
        </div>
        
        <div className="header-controls">
          <button 
            onClick={toggleCodeOnly}
            className={`btn btn-control ${showOnlyCode ? 'active' : ''}`}
            title="Toggle code-only view"
          >
            <span>{showOnlyCode ? '📖' : '📝'}</span>
            {showOnlyCode ? 'Show Explanations' : 'Code Only'}
          </button>
          
          <button 
            onClick={toggleAllExplanations}
            className={`btn btn-control ${expandedAll ? 'active' : ''}`}
            title="Expand/Collapse all explanations"
          >
            <span>{expandedAll ? '📂' : '📁'}</span>
            {expandedAll ? 'Collapse All' : 'Expand All'}
          </button>
        </div>
      </div>
      
      <div className="explanation-content">
        <div className="code-output-wrapper">
          <div className="line-numbers-output">
            {explanations.map((item, index) => (
              <div 
                key={index} 
                className="line-number-output"
                data-line-number={item.lineNumber}
              >
                {item.lineNumber}
              </div>
            ))}
          </div>
          
          <div className="code-and-explanations">
            {explanations.map((item, index) => (
              <LineExplanation
                key={index}
                lineNumber={item.lineNumber}
                code={item.code}
                explanation={item.explanation}
                isEven={index % 2 === 0}
                defaultExpanded={expandedAll}
                showExplanation={!showOnlyCode}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const LineExplanation = ({ 
  lineNumber, 
  code, 
  explanation, 
  isEven, 
  defaultExpanded = true,
  showExplanation = true
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const isEmptyLine = code.trim() === '';

  useEffect(() => {
    setIsExpanded(defaultExpanded);
  }, [defaultExpanded]);

  const toggleExpansion = () => {
    if (!isEmptyLine) {
      setIsExpanded(!isExpanded);
    }
  };

  const getLineType = () => {
    if (isEmptyLine) return 'empty';
    if (code.trim().startsWith('//') || code.trim().startsWith('/*') || code.trim().startsWith('*') || code.trim().startsWith('#')) return 'comment';
    if (code.includes('function') || code.includes('def ') || code.includes('class ')) return 'definition';
    if (code.includes('if') || code.includes('for') || code.includes('while')) return 'control';
    return 'code';
  };

  const lineType = getLineType();
  const lineTypeIcons = {
    empty: '⚪',
    comment: '💬',
    definition: '🔧',
    control: '🔄',
    code: '📄'
  };

  return (
    <div className={`line-output ${isEven ? 'even' : 'odd'} ${isEmptyLine ? 'empty-line' : ''} ${lineType} ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <div 
        className={`line-output-header ${!isEmptyLine ? 'clickable' : ''}`}
        onClick={toggleExpansion}
      >
        <div className="line-type-indicator">
          <span className="line-type-icon">
            {lineTypeIcons[lineType]}
          </span>
        </div>
        
        <div className="code-line-output">
          <code className={`language-${lineType}`}>
            {code || ' '}
          </code>
        </div>
        
        {!isEmptyLine && (
          <div className="line-actions">
            <span className={`toggle-icon ${isExpanded ? 'expanded' : ''}`}>
              {isExpanded ? '▼' : '▶'}
            </span>
          </div>
        )}
      </div>
      
      {showExplanation && !isEmptyLine && isExpanded && explanation && (
        <div className="explanation-panel">
          <div className="explanation-header">
            <span className="explanation-label">
              💡 Explanation
            </span>
            <span className="line-reference">
              Line {lineNumber}
            </span>
          </div>
          <div className="explanation-content">
            {explanation}
          </div>
        </div>
      )}
    </div>
  );
};

export const Loader = () => {
  return (
    <div className="loader-container">
      <div className="loader">
        <div className="loader-spinner"></div>
        <p>AI is analyzing your code...</p>
      </div>
    </div>
  );
};

const App = () => {
  const [code, setCode] = useState('');
  const [explanations, setExplanations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleExplainCode = async (codeToExplain) => {
    if (!codeToExplain.trim()) {
      setError('Please enter some code to explain');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      // Detect language for better explanations
      const detectedLanguage = languageDetector.detectLanguage(codeToExplain);
      
      // Use the detected language in your AI service call
      const mockExplanations = await simulateAIExplanation(codeToExplain, detectedLanguage);
      setExplanations(mockExplanations);
    } catch (err) {
      setError('Failed to generate explanations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateAIExplanation = async (code) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const lines = code.split('\n');
    return lines.map((line, index) => ({
      lineNumber: index + 1,
      code: line,
      explanation: generateMockExplanation(line, index)
    }));
  };

  const generateMockExplanation = (line, index) => {
    const explanations = [
      "This line imports the React library",
      "This defines a functional component",
      "This line declares a state variable",
      "This is a function declaration",
      "This handles user input events",
      "This line returns JSX for rendering",
      "This is a conditional rendering statement",
      "This maps over an array of items",
      "This is an event handler function",
      "This updates the component state"
    ];
    return explanations[index % explanations.length] || "This line performs an important operation";
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🤖 Code Explainer</h1>
        <p>Paste your code and get AI-powered line-by-line explanations</p>
      </header>

      <main className="app-main">
        <div className="container">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {isLoading && <Loader />}

          <div className="content-wrapper">
            <div className="input-section">
              <CodeInput 
                code={code}
                onCodeChange={setCode}
                onExplain={handleExplainCode}
                isLoading={isLoading}
              />
            </div>
            
            <div className="explanation-section">
              {!isLoading && explanations.length > 0 && (
                <CodeExplanation explanations={explanations} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;