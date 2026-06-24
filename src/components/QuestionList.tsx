import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import type { Question } from '../types/database'

const QUESTIONS_PER_PAGE = 5

const QuestionList = () => {
  const [questions, setQuestions] = useState<Question[]>([])
  const [totalCount, setTotalCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [error, setError] = useState<string | null>(null)

  const fetchQuestions = async (startIndex: number) => {
    try {
      setLoading(true)
      const from = startIndex
      const to = from + QUESTIONS_PER_PAGE - 1

      const { data, error, count } = await supabase
        .from('questions')
        .select('*', { count: 'exact' })
        .range(from, to)
        .order('id', { ascending: true })

      if (error) throw error

      if (count !== null) {
        setTotalCount(count)
      }

      if (data) {
        const questionsWithUrls = data.map((q: Question) => {
          if (q.image) {
            const { data: urlData } = supabase.storage
              .from('images') // Assuming the bucket name is 'images'
              .getPublicUrl(q.image)
            return { ...q, image: urlData.publicUrl }
          }
          return q
        })

        setQuestions((prev) => {
          const existingIds = new Set(prev.map(q => q.id))
          const newQuestions = questionsWithUrls.filter((q: Question) => !existingIds.has(q.id))
          return [...prev, ...newQuestions]
        })
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuestions(0)
  }, [])

  const handleNext = () => {
    const nextIndex = currentIndex + 1
    
    // Check if we have more questions to fetch and we've reached the end of current cache
    if (totalCount !== null && nextIndex < totalCount && questions.length <= nextIndex) {
      fetchQuestions(questions.length)
      setCurrentIndex(nextIndex)
    } else if (totalCount !== null && nextIndex < totalCount) {
      setCurrentIndex(nextIndex)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleSelectAnswer = (questionId: number, answerIndex: number) => {
    // Only allow selecting once per question
    if (selectedAnswers[questionId] !== undefined) return;

    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }))
  }

  const currentQuestion = questions[currentIndex]

  if (loading && questions.length === 0) return <div>Loading questions...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div className="question-container">
      <h2>Question {currentIndex + 1}</h2>
      {currentQuestion && (
        <div key={currentQuestion.id} className="question-item">
          <h3>{currentQuestion.question}</h3>
          {currentQuestion.image && (
            <div className="question-image">
              <img src={currentQuestion.image} alt="Question" style={{ maxWidth: '100%', borderRadius: '8px' }} />
            </div>
          )}
          <ul className="answers-list">
            {currentQuestion.answers.map((answer, index) => {
              const isSelected = selectedAnswers[currentQuestion.id] === index;
              const isCorrect = answer.correct;
              const hasBeenAnswered = selectedAnswers[currentQuestion.id] !== undefined;
              
              let statusClass = '';
              if (hasBeenAnswered) {
                if (isCorrect) {
                  statusClass = 'correct';
                } else if (isSelected) {
                  statusClass = 'incorrect';
                }
              } else if (isSelected) {
                statusClass = 'selected';
              }

              return (
                <li 
                  key={index}
                  className={`answer-option ${statusClass}`}
                  onClick={() => handleSelectAnswer(currentQuestion.id, index)}
                >
                  {answer.text}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="pagination-controls">
        <button 
          onClick={handlePrevious} 
          disabled={currentIndex === 0}
          className="nav-button"
        >
          Previous
        </button>
        <span className="page-indicator">Question {currentIndex + 1}</span>
        <button 
          onClick={handleNext} 
          disabled={(loading && questions.length <= currentIndex + 1) || (totalCount !== null && currentIndex + 1 >= totalCount)}
          className="nav-button"
        >
          {loading && questions.length <= currentIndex + 1 ? 'Loading...' : 'Next'}
        </button>
      </div>
    </div>
  )
}

export default QuestionList
