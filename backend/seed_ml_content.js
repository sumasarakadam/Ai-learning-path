/**
 * Seed: Machine Learning Domain — All 3 Phases (419, 420, 421)
 * Run: node seed_ml_content.js
 */
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pg;
const pool = new Pool({ user:process.env.DB_USER, host:process.env.DB_HOST, database:process.env.DB_NAME, password:process.env.DB_PASSWORD, port:process.env.DB_PORT });

const mlFoundations = { sections: [
  { title:"Introduction to Machine Learning", icon:"🤖", concepts:[
    { name:"What is Machine Learning?", explanation:"ML is AI that learns from data. Types: Supervised (labels), Unsupervised (no labels), Reinforcement (rewards)." },
    { name:"ML Workflow", explanation:"Data Collection → Clean → Feature Engineering → Train → Evaluate → Deploy." }
  ]},
  { title:"Python for ML – NumPy & Pandas", icon:"🐍", concepts:[
    { name:"NumPy Numerical Computing", explanation:"Fast array operations. np.array([1,2,3]). Mean, sum, dot products." },
    { name:"Pandas Data Analysis", explanation:"DataFrames for tabular data. df.head(), df.describe(), df.groupby()." }
  ]},
  { title:"Mathematics for ML", icon:"📐", concepts:[
    { name:"Linear Algebra & Calculus", explanation:"Matrices, vectors, dot products. Gradients and partial derivatives for optimization." },
    { name:"Probability & Statistics", explanation:"Mean, median, variance, distributions (Normal/Gaussian). P-values and significance." }
  ]},
  { title:"Data Preprocessing", icon:"🔧", concepts:[
    { name:"Scaling & Encoding", explanation:"StandardScaler (mean=0, std=1). One-Hot Encoding for categorical data." },
    { name:"Exploratory Data Analysis", explanation:"Visualizing data with Matplotlib and Seaborn (histograms, scatter plots)." }
  ]}
]};

const mlImplementation = { sections: [
  { title:"Regression & Evaluation", icon:"📉", concepts:[
    { name:"Linear Regression", explanation:"Predicting continuous values: y = mx + c. Evaluation: RMSE, MAE, R²." }
  ]},
  { title:"Classification Algorithms", icon:"📋", concepts:[
    { name:"Logicst & Decision Trees", explanation:"Logistic Regression for binary classification. Decision Trees for interpretable rules." },
    { name:"Random Forest & SVM", explanation:"Ensembles of trees. SVMs for high-dimensional classification." }
  ]},
  { title:"Model Tuning", icon:"⚙️", concepts:[
    { name:"Cross-Validation", explanation:"Reliable performance testing by splitting data into multiple folds." },
    { name:"Hyperparameter Tuning", explanation:"GridSearchCV and RandomizedSearchCV to find the best model settings." }
  ]},
  { title:"Ensemble Methods", icon:"👯", concepts:[
    { name:"Boosting & Bagging", explanation:"Bagging (Random Forest) reduces variance. Boosting (XGBoost, Gradient Boosting) reduces bias." }
  ]}
]};

const mlAdvanced = { sections: [
  { title:"Deep Learning", icon:"🧠", concepts:[
    { name:"Neural Networks", explanation:"Layers of neurons (Dense, ReLU). Training with Backpropagation and Adam optimizer." },
    { name:"CNNs & RNNs", explanation:"CNNs for images (Convolutions). RNNs/LSTMs for sequences and time-series." }
  ]},
  { title:"Natural Language Processing", icon:"🗣️", concepts:[
    { name:"Text Vectorization", explanation:"TF-IDF, Bag of Words. Tokenization and cleaning text data." },
    { name:"Transformers & BERT", explanation:"Modern NLP using Attention mechanisms and pre-trained models like BERT/GPT." }
  ]},
  { title:"Recommendation & Time Series", icon:"📈", concepts:[
    { name:"Recommendation Systems", explanation:"Collaborative filtering (user-item) and Content-based filtering." },
    { name:"Time Series Forecasting", explanation:"Predicting future values based on past trends (ARIMA, Prophet)." }
  ]},
  { title:"MLOps & Deployment", icon:"🚀", concepts:[
    { name:"Model Serving", explanation:"Exporting models (Pickle/SavedModel). Serving via FastAPI/Flask in Docker containers." },
    { name:"Monitoring", explanation:"Tracking drift and performance in production using tools like MLflow." }
  ]}
]};

async function seedTopic(topicId,content,label) {
  const json=JSON.stringify(content);
  const ex=await pool.query(`SELECT id FROM content WHERE topic_id=$1 AND material_type='explanation'`,[topicId]);
  if(ex.rows.length>0) {
    await pool.query(`UPDATE content SET content=$1 WHERE topic_id=$2 AND material_type='explanation'`,[json,topicId]);
    console.log(`  ✅ Updated ${topicId} (${label})`);
  } else {
    await pool.query(`INSERT INTO content(topic_id,material_type,content)VALUES($1,'explanation',$2)`,[topicId,json]);
    console.log(`  ✅ Inserted ${topicId} (${label})`);
  }
}

async function main() {
  try {
    await seedTopic(419,mlFoundations,   'ML Foundations');
    await seedTopic(420,mlImplementation,'Core ML Implementation');
    await seedTopic(421,mlAdvanced,      'Advanced ML Architecture');
    console.log('\n🤖 Machine Learning domain seeded!');
  } catch(e) { console.error('❌',e.message); }
  finally { await pool.end(); }
}
main();
