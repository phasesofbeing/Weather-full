import React, { useEffect, useState, useRef } from 'react'
import '../components/Weather.css'
import search_icon from "../assets/search.png"
import clear_icon from "../assets/clear.png"
import wind_icon from "../assets/wind.png"
import cloud from "../assets/cloud.png"
import drizzle from "../assets/drizzle.png"
import rain from "../assets/rain.png"
import snow from "../assets/snow.png"
import humidity_icon from "../assets/humidity.png"

const Weather = () => {
    const inputRef = useRef()
    const [weatherData, setWeatherData] = useState(null)
    const [message, setMessage] = useState('')

    const allIcons = {
        "01d": clear_icon,
        "01n": clear_icon,
        "02d": cloud,
        "02n": cloud,
        "03d": cloud,
        "03n": cloud,
        "04d": drizzle,
        "04n": drizzle,
        "09d": rain,
        "09n": rain,
        "10d": rain,
        "10n": rain,
        "13d": snow,
        "13n": snow,
    }

    const search = async (city) => {
        if (!city || city.trim() === '') {
            setMessage('Введите название города')
            return
        }

        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${import.meta.env.VITE_APP_ID}&lang=ru`

            const response = await fetch(url)

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Неверный API ключ. Проверьте .env файл')
                } else if (response.status === 404) {
                    throw new Error('Город не найден')
                } else {
                    throw new Error('Ошибка при получении данных')
                }
            }

            const data = await response.json()
            const icon = allIcons[data.weather[0].icon] || clear_icon

            setWeatherData({
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                temperature: Math.floor(data.main.temp),
                location: data.name,
                icon: icon,
                description: data.weather[0].description
            })

            setMessage('')

        } catch (error) {
            setMessage(error.message)
            setWeatherData(null)
        }
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            search(inputRef.current.value)
        }
    }

    useEffect(() => {
        search('London')
    }, [])

    return (
        <div className="weather">
            <div className="search-bar">
                <input 
                    ref={inputRef} 
                    placeholder="Введите название города"
                    onKeyPress={handleKeyPress}
                />
                <img 
                    src={search_icon} 
                    alt="Поиск" 
                    onClick={() => search(inputRef.current.value)}
                />
            </div>

            {message && <p className='error-message'>{message}</p>}

            {weatherData ? (
                <>
                    <img src={weatherData.icon} alt="Погода" className="weather-icon" />
                    <p className="temperature">{weatherData.temperature}°C</p>
                    <p className="location">{weatherData.location}</p>
                    <p className="description">{weatherData.description}</p>
                    
                    <div className="weather-data">
                        <div className="col">
                            <img src={humidity_icon} alt="Влажность" />
                            <div>
                                <p>{weatherData.humidity}%</p>
                                <span>Влажность</span>
                            </div>
                        </div>
                        <div className="col">
                            <img src={wind_icon} alt="Ветер" />
                            <div>
                                <p>{weatherData.windSpeed} м/с</p>
                                <span>Скорость ветра</span>
                            </div>
                        </div>
                    </div>
                </>
            ) : !message && <p style={{color: 'white'}}>Загрузка...</p>}
        </div>
    )
}

export default Weather