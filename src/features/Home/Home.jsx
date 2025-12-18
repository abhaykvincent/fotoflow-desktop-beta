import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Home.scss';
import { useDispatch, useSelector } from 'react-redux';

function Home() {
    const dispatch = useDispatch()
    const navigate = useNavigate();

    document.title = `FotoFlow | monalisa`;

    return (
        <>
            <main className="home">
                home
            </main>

        </>
    );
}

export default Home;
