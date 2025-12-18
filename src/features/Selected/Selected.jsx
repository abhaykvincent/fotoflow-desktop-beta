import React, { useState } from 'react';
import MainHeader, { 
    HeaderLeft, 
    HeaderRight, 
    NavigationControls, 
    ViewControls, 
    SearchBar 
} from '../../components/MainHeader/MainHeader';
import './Selected.scss';

function Selected() {
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <main className="selected-container">
            <MainHeader>
                <HeaderLeft>
                    <NavigationControls 
                        onBack={() => window.history.back()} 
                        onForward={() => window.history.forward()} 
                    />
                    <h1>Selected Photos</h1>
                </HeaderLeft>
                
                <HeaderRight>
                    <ViewControls viewMode={viewMode} setViewMode={setViewMode} />
                    <SearchBar 
                        value={searchQuery} 
                        onChange={setSearchQuery} 
                        placeholder="Search selected" 
                    />
                </HeaderRight>
            </MainHeader>

            <div className="content-placeholder">
                <p>No selected items yet.</p>
            </div>
        </main>
    );
}

export default Selected;
