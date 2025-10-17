import { useState } from 'react';
import { ChevronLeft, Minus } from 'lucide-react';
import './SegmentBuilder.css';

const SCHEMA_OPTIONS = [
  { label: 'First Name', value: 'first_name' },
  { label: 'Last Name', value: 'last_name' },
  { label: 'Gender', value: 'gender' },
  { label: 'Age', value: 'age' },
  { label: 'Account Name', value: 'account_name' },
  { label: 'City', value: 'city' },
  { label: 'State', value: 'state' }
];

export default function SegmentBuilder() {
  const [showPopup, setShowPopup] = useState(false);
  const [segmentName, setSegmentName] = useState('');
  const [selectedSchemas, setSelectedSchemas] = useState([]);
  const [currentSchema, setCurrentSchema] = useState('');

  const getAvailableOptions = () => {
    const selectedValues = selectedSchemas.map(s => s.value);
    return SCHEMA_OPTIONS.filter(opt => !selectedValues.includes(opt.value));
  };

  const handleAddSchema = () => {
    if (currentSchema) {
      const selected = SCHEMA_OPTIONS.find(opt => opt.value === currentSchema);
      if (selected) {
        setSelectedSchemas([...selectedSchemas, selected]);
        setCurrentSchema('');
      }
    }
  };

  const handleRemoveSchema = (index) => {
    setSelectedSchemas(selectedSchemas.filter((_, i) => i !== index));
  };

  const handleSchemaChange = (index, newValue) => {
    const newSchemas = [...selectedSchemas];
    const selected = SCHEMA_OPTIONS.find(opt => opt.value === newValue);
    if (selected) {
      newSchemas[index] = selected;
      setSelectedSchemas(newSchemas);
    }
  };

  const handleSaveSegment = async () => {
    const payload = {
      segment_name: segmentName,
      schema: selectedSchemas.map(s => ({ [s.value]: s.label }))
    };

    try {
      const webhookUrl = 'https://webhook.site/276bff59-2046-401c-84d9-6fa2c0f8216d';
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert('Segment saved successfully!');
        setShowPopup(false);
        setSegmentName('');
        setSelectedSchemas([]);
        setCurrentSchema('');
      }
    } catch (error) {
      console.error('Error saving segment:', error);
      alert('Error saving segment. Check console for details.');
    }
  };

  const getOptionsForDropdown = (currentIndex) => {
    const selectedValues = selectedSchemas
      .map((s, i) => i !== currentIndex ? s.value : null)
      .filter(Boolean);
    return SCHEMA_OPTIONS.filter(opt => !selectedValues.includes(opt.value));
  };

  return (
    <div className="segment-builder">
      <div className="segment-container">
        {!showPopup && (
          <button
            onClick={() => setShowPopup(true)}
            className="save-segment-btn"
          >
            Save segment
          </button>
        )}

        {showPopup && (
          <div className="popup-modal">
            {/* Header */}
            <div className="popup-header">
              <ChevronLeft size={20} className="back-icon" />
              <h2>Saving Segment</h2>
            </div>

            <div className="popup-body">
              {/* Segment Name Input */}
              <div className="input-group">
                <label className="input-label">
                  Enter the Name of the Segment
                </label>
                <input
                  type="text"
                  value={segmentName}
                  onChange={(e) => setSegmentName(e.target.value)}
                  placeholder="Name of the segment"
                  className="text-input"
                />
              </div>

              {/* Info Text */}
              <div className="info-text">
                <p>
                  To save your segment, you need to add the schemas to build the query
                </p>
              </div>

              {/* Traits Legend */}
              <div className="traits-legend">
                <div className="trait-item">
                  <div className="trait-dot user-trait"></div>
                  <span className="trait-label">User Traits</span>
                </div>
                <div className="trait-item">
                  <div className="trait-dot group-trait"></div>
                  <span className="trait-label">Group Traits</span>
                </div>
              </div>

              {/* Blue Box with Selected Schemas */}
              <div className="schema-box">
                {selectedSchemas.map((schema, index) => (
                  <div key={index} className="schema-item">
                    <div className="trait-dot user-trait"></div>
                    <select
                      value={schema.value}
                      onChange={(e) => handleSchemaChange(index, e.target.value)}
                      className="schema-select"
                    >
                      {getOptionsForDropdown(index).map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleRemoveSchema(index)}
                      className="remove-schema-btn"
                    >  -
                      <Minus size={16} color="#6b7280" />
                    </button>
                  </div>
                ))}

                {/* Add schema dropdown */}
                <div className="schema-dropdown-container">
                  <div className="trait-dot neutral-trait"></div>
                  <select
                    value={currentSchema}
                    onChange={(e) => setCurrentSchema(e.target.value)}
                    className="schema-dropdown"
                  > 
                    <option value="">Add schema to segment</option>
                    {getAvailableOptions().map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Add new schema link */}
              <button
                onClick={handleAddSchema}
                disabled={!currentSchema}
                className="add-schema-link"
              >
                + Add new schema
              </button>

              {/* Action Buttons */}
              <div className="action-buttons">
                <button
                  onClick={handleSaveSegment}
                  disabled={!segmentName || selectedSchemas.length === 0}
                  className="save-btn"
                >
                  Save the Segment
                </button>
                <button
                  onClick={() => {
                    setShowPopup(false);
                    setSegmentName('');
                    setSelectedSchemas([]);
                    setCurrentSchema('');
                  }}
                  className="cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}